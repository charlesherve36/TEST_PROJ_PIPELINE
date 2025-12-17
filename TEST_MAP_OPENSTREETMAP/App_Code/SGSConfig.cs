using System;
using System.Collections.Generic;
using System.Drawing;
using System.Xml;
using SuperGeo.SuperGIS.Server.CommonObject;
using SuperGeo.SuperGIS.Server.Connection;

public class SGSLayer
{

    public class Field
    {
        private string mName;
        private int mEdition;
        private int mType;
        private int mLength;
        private int mPrecision;

        public string Name { get { return mName; } set { mName = value; } }
        public int Edition { get { return mEdition; } set { mEdition = value; } }
        public int Type { get { return mType; } set { mType = value; } }
        public int Length { get { return mLength; } set { mLength = value; } }
        public int Precision { get { return mPrecision; } set { mPrecision = value; } }
    }

    public FeatureClassData m_fcd = null;
    public string m_Name;
    public int m_FeatureType;
    public string m_SpatialReferenceWKT;
    public SGSFCOMS.ISpatialReference m_SpatialReference = null;
    public string m_SRName;
    public Bitmap m_Legend = null;

    //public List<string> m_Fields = new List<string>();
    public List<Field> Fields = new List<Field>();
    private bool m_FieldsInit = false;
    public SGSLayer(string Name, XmlNodeList pXmlFields)
    {
        m_Name = Name;
        if (pXmlFields != null)
        {
            foreach (XmlElement pXmlField in pXmlFields)
            {
                Field field = new Field();
                field.Name = pXmlField.InnerText;
                Fields.Add(field);
            }
            m_FieldsInit = true;
        }
    }
    public void LoadFields(ConnectionObject pConn, ServiceResource pResource, SGSFCOMS.ISpatialReferenceFactory spaRefer)
    {
        foreach (OneLegendContent olc in pResource.LayerLegend)
        {
            if (string.Compare(olc.Name, m_Name, true) == 0)
            {
                m_Legend = olc.Legend;
                break;
            }
        }
        m_fcd = pConn.GetFeatureDefinition(pResource.ResourceName, m_Name);
        if (m_fcd == null)
            return;
        m_FeatureType = m_fcd.GeometryType;
        m_SpatialReferenceWKT = m_fcd.SpatialReference;
        m_SpatialReference = spaRefer.CreateFromWKT(m_fcd.SpatialReference);

        if (m_SpatialReference != null)
            m_SRName = m_SpatialReference.Name;
        if (!m_FieldsInit)
        {
            Fields.Clear();
            //m_Fields.Clear();
            for (int i = 0; i < m_fcd.FieldCount; i++)
            {
                string fn = m_fcd.FieldName(i);
                if (fn != "GID")
                {
                    Field field = new Field();
                    field.Name = m_fcd.FieldName(i);
                    field.Type = m_fcd.FieldType(i);
                    field.Length = m_fcd.FieldLength(i);
                    field.Precision = m_fcd.FieldPrecision(i);
                    //field.
                    Fields.Add(field);
                    //m_Fields.Add(fn);
                }
                //(SGCore.SGOFieldType)m_fcd.FieldType(i);
                //m_fcd.FieldLength(i);
                //m_fcd.FieldPrecision(i);
            }
            m_FieldsInit = true;
        }
    }
}

public class SGSConfig
{
    public SGWTileConfig m_TileConfig = null;
    public List<SGSLayer> m_pLayers = new List<SGSLayer>();
    private ConnectionObject m_ConnObject;
    private string m_UserPassString;
    private string m_ConnectionString;
    public string m_Resource;
    public ServiceResource m_ServiceResource;

    public SGSConfig(string ConfigPath)
    {
        XmlDocument pDoc = new XmlDocument();
        pDoc.Load(ConfigPath);
        XmlElement pServ = XMLAgent.SelectSingleNode(pDoc.DocumentElement, "MapService");

        m_UserPassString = GetXMLText(pServ, "UserPassString");
        m_ConnectionString = GetXMLText(pServ, "ConnectionString");
        m_Resource = GetXMLText(pServ, "Resource");

        XmlElement pExt = XMLAgent.SelectSingleNode(pDoc.DocumentElement, "MapExtent");
        double dispLeft = XMLAgent.GetDouble(GetXMLText(pExt, "Left"), 0);
        double dispTop = XMLAgent.GetDouble(GetXMLText(pExt, "Top"), 0);
        double dispRight = XMLAgent.GetDouble(GetXMLText(pExt, "Right"), 1);
        double dispBottom = XMLAgent.GetDouble(GetXMLText(pExt, "Bottom"), 1);

        XmlElement pXmlSize = XMLAgent.SelectSingleNode(pDoc.DocumentElement, "ImageSize");
        int TileWidth = ParseInt(GetXMLText(pXmlSize, "Width"), 256);
        int TileHeight = ParseInt(GetXMLText(pXmlSize, "Height"), 256);
        XmlElement pXmlInit = XMLAgent.SelectSingleNode(pDoc.DocumentElement, "MapInitial");
        int TileDepth = ParseInt(GetXMLText(pXmlInit, "MaxScaleLevel"), 10);

        XmlNodeList pXmlLayers = XMLAgent.GetElements(XMLAgent.SelectSingleNode(pXmlInit, "Layers"), "Layer");
        if (pXmlLayers != null)
        {
            foreach (XmlElement pXmlLayer in pXmlLayers)
            {
                XmlNodeList pXmlFields = XMLAgent.GetElements(XMLAgent.SelectSingleNode(pXmlLayer, "Fields"), "Field");
                m_pLayers.Add(new SGSLayer(GetXMLText(pXmlLayer, "Name"), pXmlFields));
            }
        }
        else
        {
            XmlElement ThematicLayer = XMLAgent.SelectSingleNode(pXmlInit, "ThematicLayer");
            if (ThematicLayer != null)
            {
                XmlNodeList pXmlFields = XMLAgent.GetElements(XMLAgent.SelectSingleNode(ThematicLayer, "Fields"), "Field");
                m_pLayers.Add(new SGSLayer(GetXMLText(ThematicLayer, "Name"), pXmlFields));
            }
        }
        m_TileConfig = new SGWTileConfig(dispLeft, dispTop, dispRight, dispBottom, TileWidth, TileHeight, TileDepth);
        //m_TileConfig.SetupVirtualExtent(0, 0, 1, 1);
    }
    public ConnectionObject GetConnection(string sResourcePath)
    {
        if (m_ConnObject == null)
        {
            ConnectionObject conn = new ConnectionObject(m_ConnectionString, m_UserPassString, null);
            if (!conn.Initialized)
                //throw new Exception(conn.LastErrorString);
                return null;
            if (sResourcePath == null)
                sResourcePath = m_Resource;
            if (sResourcePath == null)
                //throw new Exception("No Resource Path");
                return null;
            m_ServiceResource = conn.LoadResource(sResourcePath);
            if (m_ServiceResource == null)
                //throw new Exception(conn.LastErrorString);
                return null;
            m_ConnObject = conn;
            SGSFCOMS.ISpatialReferenceFactory spaRefer = new SGSFCOMS.SpatialReferenceFactory();
            m_TileConfig.SpatialReference = spaRefer.CreateFromWKT(m_ServiceResource.DisplayCS);

            if (m_pLayers.Count == 0 && m_ServiceResource.LayerContent != null)
            {
                foreach (OneLayerContent olc in m_ServiceResource.LayerContent)
                {
                    m_pLayers.Add(new SGSLayer(olc.Name, null));
                }
            }
            for (int i = 0; i < m_pLayers.Count; i++)
            {
                SGSLayer pLyr = m_pLayers[i] as SGSLayer;
                pLyr.LoadFields(m_ConnObject, m_ServiceResource, spaRefer);
            }
        }
        return m_ConnObject;
    }
    private string GetXMLText(XmlElement pElem, string strTag)
    {
        XmlElement pElem2 = XMLAgent.SelectSingleNode(pElem, strTag);
        if (pElem2 != null)
            return pElem2.InnerText;
        return "";
    }
    private int ParseInt(string strVal, int defaultVal)
    {
        if (strVal == null || strVal == "")
            return defaultVal;
        try
        {
            return int.Parse(strVal);
        }
        catch (Exception) { }
        return defaultVal;
    }

    public SGSLayer FindLayer(string sName)
    {
        if (m_pLayers == null)
            return null;
        foreach (SGSLayer pLyr in m_pLayers)
        {
            if (sName == pLyr.m_Name)
                return pLyr;
        }
        return null;
    }
}