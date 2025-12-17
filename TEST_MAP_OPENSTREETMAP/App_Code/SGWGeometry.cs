using System.Xml;

public class SGWGeometry
{

    public static SGSFCOMS.GeometryFactory GeometryFactory = new SGSFCOMS.GeometryFactory();
	public static void ExportGeometry(SGSFCOMS.IGeometry pg, XmlElement pGeom)
	{
		if (pg == null)
			return;

		if (pg is SGSFCOMS.IPoint)
		{
			SGSFCOMS.IPoint pt = pg as SGSFCOMS.IPoint;
			XmlElement pPart = XMLAgent.CreateElement(pGeom, "Part");
			pPart.InnerText = pt.x + " " + pt.y;
		}
		else if (pg is SGSFCOMS.ILineString)
		{
			SGSFCOMS.ILineString lr = pg as SGSFCOMS.ILineString;
			XmlElement pPart = XMLAgent.CreateElement(pGeom, "Part");
			pPart.InnerText = ExportLinearRing(lr);
		}
		else if (pg is SGSFCOMS.IPolygon)
		{
			SGSFCOMS.IPolygon pgon = pg as SGSFCOMS.IPolygon;
			XmlElement pPart = XMLAgent.CreateElement(pGeom, "Part");
			pPart.InnerText = ExportLinearRing(pgon.ExteriorRing() as SGSFCOMS.ILineString);
			int nring = pgon.NumInteriorRings;
			for (int k = 0; k < nring; k++)
			{
				pPart = XMLAgent.CreateElement(pGeom, "Part");
				pPart.InnerText = ExportLinearRing(pgon.InteriorRing(k) as SGSFCOMS.ILineString);
			}
		}
		else if (pg is SGSFCOMS.IGeometryCollection)
		{
			SGSFCOMS.IGeometryCollection pGcol = pg as SGSFCOMS.IGeometryCollection;
			for (int k = 0; k < pGcol.NumGeometries; k++)
				ExportGeometry(pGcol.geometry(k), pGeom);
		}
	}

	public static string ExportLinearRing(SGSFCOMS.ILineString pRing)
	{
		if (pRing == null)
			return null;

		int nPoint = pRing.NumPoints;
		if (nPoint <= 0)
			return null;

		string[] sArr = new string[nPoint];
		for (int j = 0; j < nPoint - 1; j++)
		{
			SGSFCOMS.SGPoint pPoint = pRing.Point(j);
			sArr[j] = pPoint.x + " " + pPoint.y;
		}
		return string.Join(",", sArr);
	}

	public static SGSFCOMS.IGeometry CreateGeom(string strGeom)
	{
		if (strGeom == null || strGeom == "")
			return null;
		SGSFCOMS.IGeometry pGeom = null;
		string tp = strGeom.Substring(0, 2);
		string strPath = strGeom.Substring(3, strGeom.Length - 4);
		if (tp == "RC")
		{
			string[] paths = strPath.Trim().Split(',');
			if (paths.Length > 0)
			{
				SGSFCOMS.Envelope pEnv = new SGSFCOMS.Envelope();
				string[] pts = paths[0].Trim().Split(' ');
				double x1 = XMLAgent.GetDouble(pts[0], 0);
				double y1 = XMLAgent.GetDouble(pts[1], 0);
				pts = paths[1].Trim().Split(' ');
				double x2 = XMLAgent.GetDouble(pts[0], 0);
				double y2 = XMLAgent.GetDouble(pts[1], 0);
				pEnv.minX = (x1 < x2 ? x1 : x2);
				pEnv.maxX = (x1 > x2 ? x1 : x2);
				pEnv.minY = (y1 < y2 ? y1 : y2);
				pEnv.maxY = (y1 > y2 ? y1 : y2);
				pGeom = pEnv;
			}
		}
		else if (tp == "PT")
		{
			SGSFCOMS.IPoint pPt = new SGSFCOMS.SGPoint();
			string[] pts = strPath.Trim().Split(' ');
			pPt.x = XMLAgent.GetDouble(pts[0], 0);
			pPt.y = XMLAgent.GetDouble(pts[1], 0);
			pGeom = pPt;
		}
		else
		{
			if (tp == "LS")
				pGeom = GeometryFactory.CreateFromWKT("LINESTRING(" + strPath + ")", null);
			else if (tp == "PG")
				pGeom = GeometryFactory.CreateFromWKT("POLYGON((" + strPath + "))", null);
			else
				pGeom = GeometryFactory.CreateFromWKT(strGeom, null);
		}
		return pGeom;
	}
}