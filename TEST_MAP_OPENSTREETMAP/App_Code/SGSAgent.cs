using System;
using System.IO;
using System.Web.UI;
using System.Drawing;
using System.Drawing.Imaging;
using System.Xml;
using System.Collections;
using System.Collections.Generic;

using SuperGeo.SuperGIS.Server.CommonObject;
using SuperGeo.SuperGIS.Server.Connection;
using SuperGeo.SuperGIS.Server.CodingLibrary;
using System.Reflection;
using System.Web;
using System.Web.SessionState;
using SGSFCOMS;
using System.Globalization;

public partial class SGSAgent
{
    SGSConfig pCfg = null;

    //private 
    private HttpResponse Response;
    private HttpServerUtility Server;
    private HttpRequest Request;
    private HttpSessionState Session;
    private HttpApplicationState Application;
    public SGSAgent(Page pg, SGSConfig Cfg)
    {
        this.Request = pg.Request;
        this.Server = pg.Server;
        this.Response = pg.Response;
        this.Session = pg.Session;
        this.Application = pg.Application;
        pCfg = Cfg;
    }

    public object Execute(bool UseDefault)
    {
        Response.Charset = "utf-8";
        string MethodName = Request.PathInfo;
        if (MethodName == null || MethodName == "")
        {
            Default();
            return null;
        }
        MethodName = MethodName.Substring(1);
        switch (MethodName)
        {
            case "Update":
                this.Update();
                break;
            case "Delete":
                this.Delete();
                break;
            case "ExecuteAddon":
                this.ExecuteAddon();
                break;
            case "GetCacheConfig":
                this.GetCacheConfig();
                break;
            case "GetCacheImage":
                this.GetCacheImage();
                break;
            case "GetImage":
                this.GetImage();
                break;
            case "GetLegend":
                this.GetLegend();
                break;
            case "Query":
                this.Query();
                break;
            case "QueryRelatedTable":
                this.QueryRelatedTable();
                break;
            case "GetTileImage":
                this.GetTileImage();
                break;
            case "GetTileConfig":
                this.GetTileConfig();
                break;
            default:
                Type t = this.GetType();
                MethodInfo m = t.GetMethod(MethodName);
                if (m == null)
                {
                    if (!UseDefault)
                        throw new Exception("Can't Find Method Name");
                    Default();
                }
                this.GetType().GetMethod(MethodName).Invoke(this, null);
                break;
        }
        return null;
    }

    public void Default()
    {
        SGWTileConfig pTCfg = pCfg.m_TileConfig;
        ConnectionObject pConn = pCfg.GetConnection(null);

        XmlDocument result = new XmlDocument();
        result.AppendChild(result.CreateProcessingInstruction("xml", "version='1.0' encoding='UTF-8'"));
        XmlElement pRoot = result.CreateElement("result");
        result.AppendChild(pRoot);
        XmlElement pXmlInfo = XMLAgent.CreateElement(pRoot, "Infomation");

        ServiceResource SR = pCfg.m_ServiceResource;
        if (SR != null)
        {
            DocumentEnvelope env = SR.Envelope;
            SGWExtent pEnv = pTCfg.Forward(new SGWExtent(env.Left, env.Top, env.Right, env.Bottom));
            XMLAgent.ExportEnvelope(XMLAgent.CreateElement(pXmlInfo, "Envelope"), pEnv.Left, pEnv.Top, pEnv.Right, pEnv.Bottom);

            SGSFCOMS.ISpatialReferenceFactory spaRefer = new SGSFCOMS.SpatialReferenceFactory();
            ISpatialReference mapSR = spaRefer.CreateFromWKT(SR.DisplayCS);
            IGeographicCoordinateSystem gcs = mapSR as IGeographicCoordinateSystem;
            IProjectedCoordinateSystem pcs = mapSR as IProjectedCoordinateSystem;

            XmlElement srElem = XMLAgent.CreateElement(pXmlInfo, "Unit");

            string unit = "";

            if (gcs != null)
            {
                unit = gcs.AngularUnit.Name;
            }
            else if (pcs != null)
            {
                unit = pcs.LinearUnit.Name;
            }
            srElem.InnerText = unit;


            OutputLayer(pXmlInfo, SR);
            List<TKProcess> tl = SR.Toolkits;
            if (tl != null)
            {
                XmlElement toolkits = XMLAgent.CreateElement(pXmlInfo, "Toolkits");
                for (int p = 0; p < tl.Count; p++)
                {
                    XmlElement tk = XMLAgent.CreateElement(toolkits, "Toolkit");
                    XmlElement name = XMLAgent.CreateElement(tk, "Name");
                    name.InnerText = tl[p]._Name;
                    XmlElement group = XMLAgent.CreateElement(tk, "GroupName");
                    group.InnerText = tl[p]._GroupName;
                    XmlElement output = XMLAgent.CreateElement(tk, "Output");
                    output.InnerText = tl[p]._Output;
                    TKParameter[] paras = tl[p]._Parameters;
                    if (paras != null)
                    {
                        for (int i = 0; i < paras.Length; i++)
                        {
                            XmlElement para = XMLAgent.CreateElement(tk, "Parameter");
                            XmlElement pcontrol = XMLAgent.CreateElement(para, "Control");
                            XmlElement pdata = XMLAgent.CreateElement(para, "Data");
                            XmlElement pname = XMLAgent.CreateElement(para, "Name");
                            XmlElement poptional = XMLAgent.CreateElement(para, "optional");
                            XmlElement ptype = XMLAgent.CreateElement(para, "type");

                            pcontrol.InnerText = paras[i]._Control;
                            pdata.InnerText = paras[i]._Data;
                            pname.InnerText = paras[i]._Name;
                            poptional.InnerText = Convert.ToString(paras[i]._Optional);
                            ptype.InnerText = paras[i]._Type;
                        }
                    }
                }
            }
        }
        XMLAgent.OutputXML(result, Request, Response);
    }

    public void GetTileConfig()
    {
        SGWTileConfig pTCfg = pCfg.m_TileConfig;
        ConnectionObject pConn = pCfg.GetConnection(null);

        XmlDocument result = new XmlDocument();
        result.AppendChild(result.CreateProcessingInstruction("xml", "version='1.0' encoding='UTF-8'"));
        XmlElement pRoot = result.CreateElement("result");
        result.AppendChild(pRoot);
        XmlElement pXmlInfo = XMLAgent.CreateElement(pRoot, "Infomation");
        SGWExtent pEnv = pTCfg.VirtualExtent;
        XMLAgent.ExportEnvelope(XMLAgent.CreateElement(pXmlInfo, "Envelope"), pEnv.Left, pEnv.Top, pEnv.Right, pEnv.Bottom);
        XmlElement pRXmlSize = XMLAgent.CreateElement(pXmlInfo, "TileSize");
        pRXmlSize.SetAttribute("Width", pTCfg.TileWidth.ToString(CultureInfo.InvariantCulture));
        pRXmlSize.SetAttribute("Height", pTCfg.TileHeight.ToString(CultureInfo.InvariantCulture));
        pRXmlSize.SetAttribute("Depth", pTCfg.TileDepth.ToString(CultureInfo.InvariantCulture));

        ServiceResource SR = pCfg.m_ServiceResource;
        if (SR != null)
        {
            OutputLayer(pXmlInfo, SR);
        }
        XMLAgent.OutputXML(result, Request, Response);
    }

    public void GetCacheConfig()
    {
        ConnectionObject pConn = pCfg.GetConnection(null);
        SGWTileConfig pTCfg = pCfg.m_TileConfig;

        XmlDocument result = new XmlDocument();
        result.AppendChild(result.CreateProcessingInstruction("xml", "version='1.0' encoding='UTF-8'"));
        XmlElement pRoot = result.CreateElement("result");
        result.AppendChild(pRoot);
        XmlElement pXmlInfo = XMLAgent.CreateElement(pRoot, "Infomation");

        ServiceResource SR = pCfg.m_ServiceResource;
        if (SR != null)
        {
            OnePublishedResource cfg = SR.PublishedResource;
            if (cfg != null)
            {
                pXmlInfo.SetAttribute("Name", cfg.Name);
                MapCacheConfig cms = cfg.GetCacheConfig();
                if (cms != null)
                {
                    pXmlInfo.SetAttribute("MapCachePath", pConn.ProviderMachine);
                    pXmlInfo.SetAttribute("ResourceName", SR.ResourceName);
                    pXmlInfo.SetAttribute("Count", SR.LayerContent.Count.ToString(CultureInfo.InvariantCulture));
                    string imgExt = ".BIN";
                    foreach (ImageCodecInfo encoder in ImageCodecInfo.GetImageEncoders())
                    {
                        if (string.Compare(encoder.MimeType, cms.ImageFormat, true) == 0)
                        {
                            string strExt = encoder.FilenameExtension;
                            if (strExt.StartsWith("*"))
                                strExt = strExt.Substring(1);
                            imgExt = strExt;
                        }
                    }
                    pXmlInfo.SetAttribute("ImageFormat", imgExt);

                    pXmlInfo.SetAttribute("TileWidth", cms.TileImageWidth.ToString(CultureInfo.InvariantCulture));
                    pXmlInfo.SetAttribute("TileHeight", cms.TileImageHeight.ToString(CultureInfo.InvariantCulture));
                    SGWExtent pCor = pTCfg.Forward(new SGWExtent(cms.CornerLeft, cms.CornerLower, cms.CornerLeft, cms.CornerLower));
                    pXmlInfo.SetAttribute("CornerLeft", XMLAgent.FromDouble(pCor.Left));
                    pXmlInfo.SetAttribute("CornerLower", XMLAgent.FromDouble(pCor.Top));
                    DocumentEnvelope env = cms.CachedRegion;

                    SGWExtent pEnv = pTCfg.Forward(new SGWExtent(env.Left, env.Top, env.Right, env.Bottom));
                    XMLAgent.ExportEnvelope(XMLAgent.CreateElement(pXmlInfo, "Envelope"), pEnv.Left, pEnv.Top, pEnv.Right, pEnv.Bottom);

                    if (cms.ScaleDefinition.Count > 0)
                    {
                        XmlElement pXmlScales = XMLAgent.CreateElement(pXmlInfo, "Scales");
                        MapScale ps1 = cms.ScaleDefinition[cms.ScaleDefinition.Count - 1];
                        double dScaleFactorX = ps1.m_ScaleFactory * cms.TileImageWidth * (pTCfg.ScaleY >= 0 ? 1 : -1);
                        double dScaleFactorY = ps1.m_ScaleFactory * cms.TileImageHeight * (pTCfg.ScaleY < 0 ? 1 : -1);

                        pXmlScales.SetAttribute("ScaleFactorX", XMLAgent.FromDouble(dScaleFactorX));
                        pXmlScales.SetAttribute("ScaleFactorY", XMLAgent.FromDouble(dScaleFactorY));
                        foreach (MapScale ps in cms.ScaleDefinition)
                        {
                            XmlElement pXmlScale = XMLAgent.CreateElement(pXmlScales, "Scale");
                            pXmlScale.InnerText = ps.m_Scale.ToString(CultureInfo.InvariantCulture);
                            pXmlScale.SetAttribute("Factor", XMLAgent.FromDouble(ps.m_ScaleFactory));
                        }
                    }
                }
            }
            OutputLayer(pXmlInfo, SR);
        }

        XMLAgent.OutputXML(result, Request, Response);
    }

    private void OutputLayer(XmlElement pXmlInfo, ServiceResource SR)
    {
        XmlElement pXmlLyrs = XMLAgent.CreateElement(pXmlInfo, "Layers");
        MapEditConfig editConfig = SR.PublishedResource.GetEditConfig();
        foreach (OneLayerContent olc in SR.LayerContent)
        {
            XmlElement pXmlLyr = XMLAgent.CreateElement(pXmlLyrs, "Layer");
            pXmlLyr.SetAttribute("Name", olc.Name);
            SGSLayer pLyr = pCfg.FindLayer(olc.Name);
            if (pLyr != null)
            {
                pXmlLyr.SetAttribute("FeatureType", pLyr.m_FeatureType.ToString(CultureInfo.InvariantCulture));
                pXmlLyr.SetAttribute("SRName", pLyr.m_SRName);
                if (pLyr.Fields.Count > 0)
                {
                    XmlElement pXmlFlds = XMLAgent.CreateElement(pXmlLyr, "Fields");
                    foreach (SGSLayer.Field field in pLyr.Fields)
                    {
                        XmlElement pXmlFld = XMLAgent.CreateElement(pXmlFlds, "Field");
                        pXmlFld.SetAttribute("Name", field.Name);
                        pXmlFld.SetAttribute("Type", field.Type.ToString(CultureInfo.InvariantCulture));
                        pXmlFld.SetAttribute("Length", field.Length.ToString(CultureInfo.InvariantCulture));
                        pXmlFld.SetAttribute("Precision", field.Precision.ToString(CultureInfo.InvariantCulture));
                    }
                }
            }

            if (editConfig != null && editConfig.m_AllowLayers != null)
            {
                pXmlLyr.SetAttribute("Editable", editConfig.m_AllowLayers.Contains(olc.Name).ToString(CultureInfo.InvariantCulture));
            }

            if (pLyr.m_fcd != null)
            {
                Settings tblRelates = pLyr.m_fcd.TableRelates;
                if (tblRelates != null)
                {
                    XmlElement pTRs = XMLAgent.CreateElement(pXmlLyr, "TableRelates");

                    for (int tr = 0; tr < tblRelates.Count; tr++)
                    {
                        XmlElement pTR = XMLAgent.CreateElement(pTRs, "TableRelate");
                        Settings tableRelate = tblRelates[tr] as Settings;

                        //String name = tableRelate[1] as String;

                        String name = CommonFunction.GetKey(tableRelate, "Name") as string;
                        String title = CommonFunction.GetKey(tableRelate, "Title") as string;
                        String targetField = CommonFunction.GetKey(tableRelate, "TargetField") as string;
                        String sourceField = CommonFunction.GetKey(tableRelate, "SourceField") as string;

                        pTR.SetAttribute("Name", name);
                        pTR.SetAttribute("Title", title);
                        pTR.SetAttribute("TargetField", targetField);
                        pTR.SetAttribute("SourceField", sourceField);
                    }
                }

                IList pLgds = pLyr.m_fcd.Legends;
                if (pLgds != null)
                {
                    XmlElement pUR = XMLAgent.CreateElement(pXmlLyr, "Legend");
                    IEnumerable flds2 = CommonFunction.GetKey(pLgds, "Fields") as IEnumerable;
                    if (flds2 != null)
                    {
                        foreach (IEnumerable fld in flds2)
                        {
                            XmlElement pFld = XMLAgent.CreateElement(pUR, "Field");
                            pFld.SetAttribute("Alias", CommonFunction.GetKey(fld, "Alias") as String);
                            pFld.InnerText = CommonFunction.GetKey(fld, "Name") as String;
                        }
                    }

                    IEnumerable dsym = CommonFunction.GetKey(pLgds, "Default") as IEnumerable;
                    if (dsym != null)
                    {
                        XMLAgent.CreateElement(pUR, "Default").SetAttribute("Label", CommonFunction.GetKey(dsym, "Label") as String);
                    }
                    IEnumerable syms = CommonFunction.GetKey(pLgds, "Symbols") as IEnumerable;
                    if (syms != null)
                    {
                        foreach (IEnumerable sym in syms)
                        {
                            XmlElement pUnique = XMLAgent.CreateElement(pUR, "Symbol");
                            pUnique.SetAttribute("Label", CommonFunction.GetKey(sym, "Label") as String);

                            IEnumerable vles = CommonFunction.GetKey(sym, "Values") as IEnumerable;
                            foreach (String vle in vles)
                            {
                                XMLAgent.CreateElement(pUnique, "Value").InnerText = vle;
                            }
                        }
                    }
                }
            }
        }
    }

    public void GetCacheImage()
    {
        Response.Charset = "utf-8";
        ConnectionObject Conn = pCfg.GetConnection(null);
        if (Conn == null)
            return;
        ServiceResource SR = pCfg.m_ServiceResource;
        if (SR == null)
            return;
        int nSIndex = int.Parse(Request["S"]);
        int nXIndex = int.Parse(Request["X"]);
        int nYIndex = int.Parse(Request["Y"]);
        int nLIndex = int.Parse(Request["L"]);
        MemoryStream pStm = Conn.GetCacheImage(SR.ResourceName, nSIndex, nXIndex, nYIndex, nLIndex);
        if (pStm == null)
        {
            return;
        }
        pStm.WriteTo(Response.OutputStream);
    }

    public void GetTileImage()
    {
        Response.Charset = "utf-8";
        SGWTileConfig pTCfg = pCfg.m_TileConfig;
        string Serial = Request["Serial"];
        if (Serial == null)
            return;
        string Layer = Request["Layer"];
        string Level = Serial.Length.ToString(CultureInfo.InvariantCulture);
        string sFile = string.Format("S{0}{1}.bin", Level.PadLeft(2, '0'), Serial);
        string CachePath = "SGSMapCache";
        if (pCfg.m_Resource != null && pCfg.m_Resource != "")
            CachePath = CachePath + @"\" + pCfg.m_Resource;
        if (Layer != null && Layer != "")
            CachePath = CachePath + @"\" + Layer;

        string CacheCurPath = Server.MapPath(CachePath);
        string FilePath = CacheCurPath + @"\" + sFile;
        if (!File.Exists(FilePath))
        {
            if (!Directory.Exists(CacheCurPath))
                Directory.CreateDirectory(CacheCurPath);
            Bitmap imgBmp = CreateImage(pCfg, pTCfg.GetExtent(Serial), pTCfg.TileWidth, pTCfg.TileHeight, Layer);
            if (imgBmp == null)
                return;
            imgBmp.Save(FilePath, ImageFormat.Png);
        }
        Response.Redirect(Request.ApplicationPath + "/" + CachePath + "/" + sFile);
    }

    public void GetImage()
    {
        string overlay = Request["Overlay"];
        Response.Charset = "utf-8";
        SGWTileConfig pTCfg = pCfg.m_TileConfig;
        SGWExtent pEnv = new SGWExtent(
            XMLAgent.GetDouble(Request["Left"], 0),
            XMLAgent.GetDouble(Request["Top"], 0),
            XMLAgent.GetDouble(Request["Right"], 0),
            XMLAgent.GetDouble(Request["Bottom"], 0));
        SGWExtent pExt = pTCfg.Inverse(pEnv);

        List<string> layers = null;

        if (Request["layers"] != null)
        {
            layers = new List<string>();
            string[] tlyrs = Request["layers"].Split('|');
            if (tlyrs.Length > 0)
            {
                foreach (string s in tlyrs)
                {
                    layers.Add(s);
                }
            }
        }

        Bitmap imgBmp = CreateImage(pCfg, pExt, int.Parse(Request["Width"]), int.Parse(Request["Height"]), layers, overlay, Request["transcolor"]);
        if (imgBmp == null)
            return;
        MemoryStream pStm = new MemoryStream();
        imgBmp.Save(pStm, ImageFormat.Png);
        Response.ContentType = "image/png";
        pStm.WriteTo(Response.OutputStream);
    }

    public void GetLegend()
    {
        Response.Charset = "utf-8";
        ConnectionObject Conn = pCfg.GetConnection(null);
        if (Conn == null)
            return;
        ServiceResource SR = pCfg.m_ServiceResource;
        if (SR == null)
            return;
        string sName = Request["Layer"];
        SGSLayer pLyr = pCfg.FindLayer(sName);
        if (pLyr == null)
            return;

        Bitmap imgBmp = pLyr.m_Legend;
        //Bitmap imgBmp = SR.LayerLegend[2].Legend;
        int nLgd = -1;
        if (int.TryParse(Request["Legend"], out nLgd))
        {
            if (pLyr.m_fcd != null)
            {
                IList pLgds = pLyr.m_fcd.Legends;
                if (pLgds != null)
                {
                    IEnumerable dsym = CommonFunction.GetKey(pLgds, "Default") as IEnumerable;
                    IList syms = CommonFunction.GetKey(pLgds, "Symbols") as IList;
                    if (dsym != null)
                    {
                        if (nLgd == 0)
                        {
                            MemoryStream ms = new MemoryStream(Convert.FromBase64String(CommonFunction.GetKey(dsym, "Image") as String));
                            imgBmp = new Bitmap(ms);
                        }
                        nLgd--;
                    }
                    if (nLgd >= 0 && nLgd < syms.Count)
                    {
                        MemoryStream ms = new MemoryStream(Convert.FromBase64String(CommonFunction.GetKey(syms[nLgd] as IEnumerable, "Image") as String));
                        imgBmp = new Bitmap(ms);
                    }
                }
            }
        }
        if (imgBmp == null)
            return;
        MemoryStream pStm = new MemoryStream();
        imgBmp.Save(pStm, ImageFormat.Png);
        Response.ContentType = "image/png";
        pStm.WriteTo(Response.OutputStream);
    }

    public void QueryRelatedTable()
    {
        Response.Charset = "utf-8";
        SGWTileConfig pTCfg = pCfg.m_TileConfig;
        XmlDocument result = new XmlDocument();
        result.AppendChild(result.CreateProcessingInstruction("xml", "version='1.0' encoding='UTF-8'"));
        XmlElement pRoot = result.CreateElement("result");
        result.AppendChild(pRoot);
        SGSFCOMS.ISpatialReference pSRef = null;
        string sName = Request["Layer"];
        string relationName = Request["RelationName"];
        string gid = Request["GID"];
        SGSLayer pLyr = pCfg.FindLayer(sName);
        if (pLyr != null)
        {
            sName = pLyr.m_Name;
            pSRef = pLyr.m_SpatialReference;
        }



        ConnectionObject pConn = pCfg.GetConnection(null);
        ServiceResource SR = pCfg.m_ServiceResource;
        IdentifyResult pRslt = null;

        pRslt = pConn.SearchRelatedTable(SR.ResourceName, sName, relationName, gid);
        if (pRslt == null || !pRslt.Found)
        {
            XMLAgent.OutputXML(result, Request, Response);
            return;
        }
        int fCount = pRslt.FieldCount;
        XmlElement pNode = null;
        XmlElement pValues = null;
        string sGID = null;

        List<string> gids = new List<string>();

        for (int k = 0; k < fCount; k++)
        {
            string fn = pRslt.Fields[k * 2].ToString();
            if (fn == "GID")
            {
                sGID = pRslt.Fields[k * 2 + 1].ToString();
                gids.Add(sGID);
            }
        }
        List<Settings> features = new List<Settings>();
        //List<Settings> features = pConn.GetFeature(SR.ResourceName, sName, gids);
        //Settings psSet = new Settings();
        Settings tSets = null;
        Settings fielsSets = null;


        int fieldCount = 0;
        for (int k = 0; k < fCount; k++)
        {
            string fn = pRslt.Fields[k * 2].ToString();
            if (fn == "---------")
            {
                tSets = new Settings();
                fielsSets = new Settings();
                tSets.Add(null);
                tSets.Add(null);
                tSets.Add(fielsSets);
                tSets.Add(null);
                features.Add(tSets);
                fieldCount++;
                continue;
            }

            fielsSets.Add(fn);
            fielsSets.Add(pRslt.Fields[k * 2 + 1]);
        }

        if (features != null)
        {
            for (int f = 0; f < features.Count; f++)
            {
                pNode = XMLAgent.CreateElement(pRoot, "Feature");
                pValues = XMLAgent.CreateElement(pNode, "Values");
                Settings sets = features[f];
                Settings attributes = sets[2] as Settings;
                for (int k = 0; k < attributes.Count / 2; k++)
                {
                    string fn = attributes[k * 2].ToString();
                    XmlElement attrXML = XMLAgent.CreateElement(pValues, fn);
                    if (attributes[k * 2] == null)
                        attrXML.InnerText = "<NULL>";
                    else
                        attrXML.InnerText = attributes[k * 2 + 1].ToString();
                }
            }
        }
        XMLAgent.OutputXML(result, Request, Response);
    }

    public void Query()
    {
        Response.Charset = "utf-8";
        SGWTileConfig pTCfg = pCfg.m_TileConfig;
        XmlDocument result = new XmlDocument();
		result.AppendChild(result.CreateProcessingInstruction("xml", "version='1.0' encoding='UTF-8'"));
        XmlElement pRoot = result.CreateElement("result");
        result.AppendChild(pRoot);
        SGSFCOMS.ISpatialReference pSRef = null;
        string sName = Request["Layer"];
        SGSLayer pLyr = pCfg.FindLayer(sName);

        if (pLyr != null)
        {
            sName = pLyr.m_Name;
            pSRef = pLyr.m_SpatialReference;
        }

        string strExpr = Request["EXPR"];
        string strGeom = Request["GEOM"];

        ConnectionObject pConn = pCfg.GetConnection(null);
        SGSFCOMS.IGeometry pGeom = pTCfg.Inverse(SGWGeometry.CreateGeom(strGeom)) as SGSFCOMS.IGeometry;
        ServiceResource SR = pCfg.m_ServiceResource;
        IdentifyResult pRslt = null;

        if (pGeom != null)
        {
            SGDataAccess.IBinarySpatialOperator pOpr = new SGDataAccess.BinarySpatialOperatorClass();
            pOpr.Geometry = pGeom;
            pOpr.OperatorType = SGDataAccess.SGOBinarySpatialOperatorType.SGO_BSOT_Intersects;
            pRslt = pConn.Search(SR.ResourceName, sName, pOpr as SGCore.IFeatureFilter);
        }
        else if (strExpr != null && strExpr != "")
        {
            SGDataAccess.IExpressionFilter pExp = new SGDataAccess.ExpressionFilter();
            pExp.Expression = strExpr;
            pRslt = pConn.Search(SR.ResourceName, sName, pExp as SGCore.IFeatureFilter);
        }

        if (pRslt == null || !pRslt.Found)
        {
            XMLAgent.OutputXML(result, Request, Response);
            return;
        }

        int fCount = pRslt.FieldCount;
        XmlElement pNode = null;
        XmlElement pValues = null;
        string sGID = null;

        List<string> gids = new List<string>();

        for (int k = 0; k < fCount; k++)
        {
            string fn = pRslt.Fields[k * 2].ToString();
            if (fn == "GID")
            {
                sGID = pRslt.Fields[k * 2 + 1].ToString();
                gids.Add(sGID);
            }
        }

        List<Settings> features = pConn.GetFeature(SR.ResourceName, sName, gids);

        if (features != null)
        {
            for (int f = 0; f < features.Count; f++)
            {
                pNode = XMLAgent.CreateElement(pRoot, "Feature");
                pValues = XMLAgent.CreateElement(pNode, "Values");
                Settings sets = features[f];
                string GID = sets[0] as string;
                pNode.SetAttribute("ID", GID);
                Object geometry = sets[1] as Object;
                Settings attributes = sets[2] as Settings;
                SGSFCOMS.IGeometry iGeom = SGWGeometry.GeometryFactory.CreateFromWKB(geometry, pSRef);
                SGSFCOMS.IWks pWks = pTCfg.Forward(iGeom) as SGSFCOMS.IWks;
                if (pWks != null)
                {
                    XmlElement pGNode = XMLAgent.CreateElement(pNode, "Geometry");
                    pGNode.InnerText = pWks.ExportToWKT();
                }
                for (int attr = 0; attr < pLyr.Fields.Count; attr++)
                {
                    XmlElement attrXML = XMLAgent.CreateElement(pValues, pLyr.Fields[attr].Name);
                    if (attributes[attr] == null)
                        attrXML.InnerText = "<NULL>";
					else if (!string.IsNullOrEmpty(attributes[attr].ToString()))
						attrXML.InnerText = attributes[attr].ToString();
                }
            }
        }
        XMLAgent.OutputXML(result, Request, Response);
    }

    public void Update()
    {
        Response.Charset = "utf-8";
        SGWTileConfig pTCfg = pCfg.m_TileConfig;
        XmlDocument result = new XmlDocument();
        result.AppendChild(result.CreateProcessingInstruction("xml", "version='1.0' encoding='UTF-8'"));
        XmlElement pRoot = result.CreateElement("result");
        result.AppendChild(pRoot);
		string requestType = Request.ContentType;
		string sName = "";
		string strGeom = "";
		string sValues = "";
		string sGID = "";

		if (requestType == "text/xml") //回傳為xmldocument的形式
		{
			XmlDocument requestRead = new XmlDocument();
			requestRead.Load(new MemoryStream(Request.BinaryRead(Request.TotalBytes)));

			XmlElement tempnode = XMLAgent.SelectSingleNode(requestRead.DocumentElement, "sid");
			sGID = tempnode.InnerText;

			tempnode = XMLAgent.SelectSingleNode(requestRead.DocumentElement, "sgeom");
			strGeom = tempnode.InnerText;

			tempnode = XMLAgent.SelectSingleNode(requestRead.DocumentElement, "svalues");
			sValues = tempnode.InnerText;

			tempnode = XMLAgent.SelectSingleNode(requestRead.DocumentElement, "layer");
			sName = tempnode.InnerText;
		}
		else //回傳為KVP的形式
		{
			sName = Request["Layer"];
			strGeom = Request["GEOM"];
			sValues = Request["Values"];
			sGID = Request["ID"];
		}

        SGSLayer pLyr = pCfg.FindLayer(sName);
        if (pLyr == null)
        {
            XMLAgent.OutputXML(result, Request, Response);
            return;
        }

        SGSFCOMS.IGeometry pGeom = pTCfg.Inverse(SGWGeometry.CreateGeom(strGeom));

        if (sGID == null)
            sGID = "";
        if (sValues == null)
            sValues = "";
        ConnectionObject pConn = pCfg.GetConnection(null);

        if (pLyr.m_fcd == null)
        {
            XMLAgent.OutputXML(result, Request, Response);
            return;
        }
        ServiceResource SR = pCfg.m_ServiceResource;
		
		if (pGeom != null)
			pGeom = pGeom.Project(pLyr.m_SpatialReference);
        
		string tsGIS = sGID;
        Settings attrs = new Settings();
        string[] inAttrs = sValues.Split(',');

		if (string.IsNullOrEmpty(sGID))
		{
			int min = Math.Min(inAttrs.Length, pLyr.Fields.Count);
			for (int i = 0; i < min; i++)
			{
				attrs.Add(inAttrs[i]);
			}
		}
		else
		{
		    List<String> gids = new List<String>();
		    gids.Add(tsGIS);
		    List<Settings> set = pConn.GetFeature(SR.ResourceName, pLyr.m_Name, gids);

			if (set == null || set.Count <= 0)
			{
				int min = Math.Min(inAttrs.Length, pLyr.Fields.Count);
				for (int i = 0; i < min; i++)
				{
					attrs.Add(inAttrs[i]);
				}
			}
			else
			{
				Settings fOne = set[0] as Settings;
				attrs = fOne[2] as Settings;
				for (int i = 0; i < inAttrs.Length && i < attrs.Count; i++)
					attrs[i] = inAttrs[i];
			}
		}

        SGSFCOMS.IWks pWks = null;
		if (pGeom != null)
			pWks = pGeom as SGSFCOMS.IWks;

        FeatureClassData editData = new FeatureClassData(pLyr.m_fcd);
        editData.Name = pLyr.m_Name;

		if (pWks != null)
			editData.Update(sGID, pWks.ExportToWKB(), attrs);
		else
			editData.Update(sGID, null, attrs);

        Settings rset = pConn.FeatureUpdate(SR.ResourceName, editData);
        if (rset == null)
        {
            pRoot.SetAttribute("Status", "False");
            XMLAgent.OutputXML(result, Request, Response);
            return;
        }
        Settings rone = rset[0] as Settings;
        string fgid = (string)rone[0];
        int nStatus = (int)rone[1];
        pRoot.SetAttribute("Status", "True");
        pRoot.SetAttribute("ID", fgid);
        XMLAgent.OutputXML(result, Request, Response);
    }

    public void Delete()
    {
        Response.Charset = "utf-8";
        XmlDocument result = new XmlDocument();
        result.AppendChild(result.CreateProcessingInstruction("xml", "version='1.0' encoding='UTF-8'"));
        XmlElement pRoot = result.CreateElement("result");

        result.AppendChild(pRoot);
        string sName = Request["Layer"];
        string sGID = Request["ID"];
        SGSLayer pLyr = pCfg.FindLayer(sName);
        if (pLyr == null)
        {
            XMLAgent.OutputXML(result, Request, Response);
            return;
        }

        if (string.IsNullOrEmpty(sGID))
            return;
        ConnectionObject pConn = pCfg.GetConnection(null);
        if (pLyr.m_fcd == null)
        {
            XMLAgent.OutputXML(result, Request, Response);
            return;
        }
        ServiceResource SR = pCfg.m_ServiceResource;

        List<String> gids = new List<String>();
        gids.Add(sGID);

        List<Settings> setR = pConn.GetFeature(SR.ResourceName, pLyr.m_Name, gids);
        if (setR.Count <= 0)
        {
            pRoot.SetAttribute("Status", "False");
            XMLAgent.OutputXML(result, Request, Response);
            return;
        }
        Settings oneR = setR[0] as Settings;
        FeatureClassData editData = new FeatureClassData(pLyr.m_fcd);
        editData.Name = pLyr.m_Name;
        editData.Delete(sGID);

        Settings rset = pConn.FeatureUpdate(SR.ResourceName, editData);

        if (rset == null || rset.Count <= 0)
        {
            pRoot.SetAttribute("Status", "False");
            XMLAgent.OutputXML(result, Request, Response);
            return;
        }

        Settings rone = rset[0] as Settings;
        string fgid = (string)rone[0];
        int nStatus = (int)rone[1];
        pRoot.SetAttribute("ID", fgid);
        pRoot.SetAttribute("Status", "True");
        XMLAgent.OutputXML(result, Request, Response);
    }

    public void ExecuteAddon()
    {
        SGWTileConfig pTCfg = pCfg.m_TileConfig;
        SGSFCOMS.ISpatialReference sptRef = pTCfg.SpatialReference;

        XmlDocument result = new XmlDocument();
        result.AppendChild(result.CreateProcessingInstruction("xml", "version='1.0' encoding='UTF-8'"));
        XmlElement pRoot = result.CreateElement("result");
        result.AppendChild(pRoot);

        String AbilityName = Request["AbilityName"];
        String Class = Request["Class"];
        String Method = Request["Method"];

        String sParameters = Request["Parameters"];

        List<Object> Paramters = new List<Object>();
        if (sParameters.StartsWith("["))
            sParameters = sParameters.Remove(0, 1);
        ParseParameters(ref sParameters, Paramters);

        ConnectionObject pConn = pCfg.GetConnection(null);
        ServiceResource SR = pCfg.m_ServiceResource;
        Object outObj = pConn.RunAddonFunctionEx(SR.ResourceName, AbilityName, Class, Method, Paramters);
        if (outObj is FunctionParameters)
        {
            FunctionParameters paras_out = outObj as FunctionParameters;
            if (paras_out != null && paras_out.Count > 0)
            {
                for (int i = 1; i < paras_out.Count; i++)
                {
                    ArrayList arRow = paras_out[i] as ArrayList;
                    if (arRow == null)
                        continue;
                    XmlElement pNode = XMLAgent.CreateElement(pRoot, "Feature");
                    if (arRow.Count >= 2)
                    {
                        ArrayList arData = arRow[1] as ArrayList;
                        XmlElement pValues = XMLAgent.CreateElement(pNode, "Values");
                        foreach (ArrayList arFld in arData)
                        {
                            XmlElement pValue = XMLAgent.CreateElement(pValues, arFld[0] as String);
                            pValue.InnerText = arFld[1].ToString();
                        }
                    }
                    if (arRow.Count >= 3)
                    {
                        SGSFCOMS.IGeometry pGeom = SGWGeometry.GeometryFactory.CreateFromWKB(arRow[2], sptRef);
                        SGSFCOMS.IWks pWks = pTCfg.Forward(pGeom) as SGSFCOMS.IWks;
                        if (pWks != null)
                        {
                            XmlElement pGNode = XMLAgent.CreateElement(pNode, "Geometry");
                            pGNode.InnerText = pWks.ExportToWKT();
                        }
                    }
                }
            }
            XMLAgent.OutputXML(result, Request, Response);
        }
        else if (outObj is MemoryStream)
        {
            MemoryStream ms = outObj as MemoryStream;
            ms.WriteTo(Response.OutputStream);
            return;
        }
        else if (outObj == null)
        {
            XmlElement excep = XMLAgent.CreateElement(pRoot, "exception");
            excep.InnerText = "Null Result";
            XMLAgent.OutputXML(result, Request, Response);
        }
        else
        {
            XmlElement excep = XMLAgent.CreateElement(pRoot, "exception");
            excep.InnerText = "Unidentified result" + outObj.GetType().ToString();
            XMLAgent.OutputXML(result, Request, Response);
        }
    }

    static private void ParseParameters(ref String sParamters, List<Object> Paramters)
    {
        sParamters = sParamters.TrimStart(new char[] { ' ' });
        while (!String.IsNullOrEmpty(sParamters))
        {
            if (sParamters.StartsWith("["))
            {
                sParamters = sParamters.Remove(0, 1);
                List<Object> subParamters = new List<Object>();
                ParseParameters(ref sParamters, subParamters);
                Paramters.Add(subParamters);
            }
            else if (sParamters.StartsWith("]"))
            {
                sParamters = sParamters.Remove(0, 1);
                return;
            }
            else
            {
                String strTmp = null;
                int eidx = 0;
                if (sParamters.StartsWith("\""))
                {
                    eidx = sParamters.IndexOf("\"", 1);
                    strTmp = sParamters.Substring(1, eidx - 1);
                }
                int eidx1 = sParamters.IndexOf(",", eidx);
                int eidx2 = sParamters.IndexOf("]", eidx);
                if (eidx1 < 0 && eidx2 < 0)
                    eidx = sParamters.Length;
                else if (eidx1 < 0)
                    eidx = eidx2;
                else if (eidx2 < 0)
                    eidx = eidx1;
                else
                    eidx = Math.Min(eidx1, eidx2);
                if (strTmp == null)
                    strTmp = sParamters.Substring(0, eidx).Trim();
                sParamters = sParamters.Remove(0, eidx + 1);
                Paramters.Add(strTmp);
            }
            sParamters = sParamters.TrimStart(new char[] { ' ' });
        }
    }

    static private void GetFeatureGeometry(SGWTileConfig pTCfg, ConnectionObject pConn, ServiceResource SR,
        SGSFCOMS.ISpatialReference sptRef, string LayerName, string sGID, XmlElement pNode)
    {
        if (pNode == null || sGID == null)
            return;
        List<String> gids = new List<String>();
        gids.Add(sGID);

        List<Settings> set = pConn.GetFeature(SR.ResourceName, LayerName, gids);
        if (set == null || set.Count <= 0)
            return;
        Settings one = set[0] as Settings;

        SGSFCOMS.IGeometry pGeom = SGWGeometry.GeometryFactory.CreateFromWKB(one[1], sptRef);
        SGSFCOMS.IWks pWks = pTCfg.Forward(pGeom) as SGSFCOMS.IWks;
        if (pWks != null)
        {
            XmlElement pGNode = XMLAgent.CreateElement(pNode, "Geometry");
            pGNode.InnerText = pWks.ExportToWKT();
        }
    }

    static private Bitmap CreateImage(SGSConfig pCfg, SGWExtent pExt, int nWidth, int nHeight, string Layer)
    {
        ConnectionObject Conn = pCfg.GetConnection(null);
        if (Conn == null)
            return null;
        ServiceResource SR = pCfg.m_ServiceResource;

        MapDisplayParameter mdp = new MapDisplayParameter();
        mdp.Width = nWidth;
        mdp.Height = nHeight;
        mdp.MapLeft = pExt.Left;
        mdp.MapTop = pExt.Top;
        mdp.MapRight = pExt.Right;
        mdp.MapBottom = pExt.Bottom;

        LayerContent LyrCnt = EncDecCode.CloneObject(SR.LayerContent);
        LyrCnt.AllowFreeScale = true;
        if (Layer != null && Layer.Length > 0)
        {
            foreach (OneLayerContent Lyr in LyrCnt)
                Lyr.Visible = (string.Compare(Lyr.Name, Layer, true) == 0);
        }
        LyrCnt.CacheEnable = false;
        Bitmap img = Conn.Display(SR, LyrCnt, mdp, LyrCnt.SRWellKnownText, SR.DisplayCS,
            null, SR.BackColor, false, "image/png", 96, 96, null);
        if (img == null)
            return null;
        Color clr = SR.BackColor;
        img.MakeTransparent(clr);
        return img;
    }
    private Bitmap CreateImage(SGSConfig pCfg, SGWExtent pExt, int nWidth, int nHeight, List<string> Layers, string overlay, string transcolor)
    {
        ConnectionObject Conn = pCfg.GetConnection(null);
        if (Conn == null)
            return null;
        ServiceResource SR = pCfg.m_ServiceResource;

        MapDisplayParameter mdp = new MapDisplayParameter();
        mdp.Width = nWidth;
        mdp.Height = nHeight;
        mdp.MapLeft = pExt.Left;
        mdp.MapTop = pExt.Top;
        mdp.MapRight = pExt.Right;
        mdp.MapBottom = pExt.Bottom;

        LayerContent LyrCnt = EncDecCode.CloneObject(SR.LayerContent);
        LyrCnt.AllowFreeScale = true;

        if (Layers != null)
        {
            int i = 0;
            for (i = 0; i < LyrCnt.Count; i++)
            {
                LyrCnt[i].Visible = Layers.Contains(i.ToString(CultureInfo.InvariantCulture));
            }
        }


        if (!string.IsNullOrEmpty(Request["DynamicLayers"]))
        {

            XmlDocument doc = new XmlDocument();
            try
            {
                doc.LoadXml(Request["DynamicLayers"]);
                XmlNodeList dynamicLayerNodes = doc.DocumentElement.SelectNodes("DynamicLayer");

                foreach (XmlNode dynamicLayerNode in dynamicLayerNodes)
                {
                    XmlNode nameNode = dynamicLayerNode.SelectSingleNode("Name/text()");

                    if (nameNode == null)
                        continue;
                    int j = 0;
                    for (j = 0; j < LyrCnt.Count; j++)
                    {
                        OneLayerContent oneLayerCnt = LyrCnt[j];
                        if (oneLayerCnt.Name != nameNode.Value)
                            continue;

                        XmlNode rendererNode = dynamicLayerNode.SelectSingleNode("Renderer");
                        if (rendererNode != null)
                        {
                            if (oneLayerCnt.DrawingInfo == null)
                                oneLayerCnt.DrawingInfo = new DrawingInfo();
                            oneLayerCnt.DrawingInfo.Renderer = rendererNode.OuterXml;
                        }
                        break;
                    }
                }
            }
            catch
            {
                ;
            }
        }

        LyrCnt.CacheEnable = false;

        Bitmap img = null;
        Color transColor;
        if (!String.IsNullOrEmpty(overlay)) //將Process路徑傳到伺服器
        {
            Settings DLyrs = new Settings();
            ArrayList dLyr = CommonFunction.CreateSetting(DLyrs, overlay);
            LayerContent lc = new LayerContent();
            try
            {
                transColor = ColorTranslator.FromHtml(transcolor);
            }
            catch (Exception)
            {
                transColor = Color.FromArgb(12, 34, 56);
            }
            img = Conn.Display(SR, lc, mdp, LyrCnt.SRWellKnownText, SR.DisplayCS, transColor, transColor, false, "image/png", 96, 96, DLyrs);
        }
        else
        {
            transColor = SR.BackColor;
            img = Conn.Display(SR, LyrCnt, mdp, LyrCnt.SRWellKnownText, SR.DisplayCS, SR.BackColor, SR.BackColor, false, "image/png", 96, 96, null);
        }
        if (img == null)
            return null;
        img.MakeTransparent(transColor);
        return img;
    }
}