using System;
public class SGWExtent
{
	private double m_Left;
	private double m_Top;
	private double m_Right;
	private double m_Bottom;
	public SGWExtent(double dLeft, double dTop, double dRight, double dBottom)
	{
		m_Left = dLeft;
		m_Top = dTop;
		m_Right = dRight;
		m_Bottom = dBottom;
	}
	public double Left { get { return m_Left; } set { m_Left = value; } }
	public double Top { get { return m_Top; } set { m_Top = value; } }
	public double Right { get { return m_Right; } set { m_Right = value; } }
	public double Bottom { get { return m_Bottom; } set { m_Bottom = value; } }
	public double Width { get { return m_Right - m_Left; } }
	public double Height { get { return m_Bottom - m_Top; } }
	public SGSFCOMS.Envelope ToEnvelope()
	{
		SGSFCOMS.Envelope pEnv = new SGSFCOMS.EnvelopeClass();
		pEnv.minX = m_Left;
		pEnv.maxY = m_Top;
		pEnv.maxX = m_Right;
		pEnv.minY = m_Bottom;
		return pEnv;
	}
}

public class SGWConfig
{
	protected SGWExtent m_Extent;
	private SGSFCOMS.ISpatialReference m_SptRef = null;
	double m_ScaleX = 1;
	double m_ScaleY = 1;
	double m_OffsetX = 0;
	double m_OffsetY = 0;

	public SGWConfig(double dLeft, double dTop, double dRight, double dBottom)
	{
		m_Extent = new SGWExtent(dLeft, dTop, dRight, dBottom);
	}
	public SGWConfig(double dLeft, double dTop, double dRight, double dBottom,
		double ScaleX, double ScaleY, double OffsetX, double OffsetY)
	{
		m_Extent = new SGWExtent(dLeft, dTop, dRight, dBottom);
		m_ScaleX = ScaleX;
		m_ScaleY = ScaleY;
		m_OffsetX = OffsetX;
		m_OffsetY = OffsetY;
	}

	public double ScaleX { get { return m_ScaleX; } set { m_ScaleX = value; } }
	public double ScaleY { get { return m_ScaleY; } set { m_ScaleY = value; } }
	public double OffsetX { get { return m_OffsetX; } set { m_OffsetX = value; } }
	public double OffsetY { get { return m_OffsetY; } set { m_OffsetY = value; } }
	public SGSFCOMS.ISpatialReference SpatialReference { get { return m_SptRef; } set { m_SptRef = value; } }

	public void SetupVirtualExtent(double dLeft, double dTop, double dRight, double dBottom)
	{
		m_ScaleX = (dRight - dLeft) / m_Extent.Width;
		m_ScaleY = (dBottom - dTop) / m_Extent.Height;
		m_OffsetX = (dLeft - m_Extent.Left) / m_Extent.Width;
		m_OffsetY = (dTop - m_Extent.Top) / m_Extent.Height;
	}

	public SGWExtent Extent { get { return m_Extent; } set { m_Extent = value; } }
	public SGWExtent VirtualExtent  { get { return Forward(m_Extent); } }

	public SGWExtent Forward(SGWExtent pExt)
	{
		if (pExt == null)
			return null;
		return new SGWExtent(
			pExt.Left * m_ScaleX + m_OffsetX,
			pExt.Top * m_ScaleY + m_OffsetY,
			pExt.Right * m_ScaleX + m_OffsetX,
			pExt.Bottom * m_ScaleY + m_OffsetY);
	}
	public SGWExtent Inverse(SGWExtent pExt)
	{
		if (pExt == null)
			return null;
		return new SGWExtent(
			(pExt.Left - m_OffsetX) / m_ScaleX,
			(pExt.Top - m_OffsetX) / m_ScaleY,
			(pExt.Right - m_OffsetX) / m_ScaleX,
			(pExt.Bottom - m_OffsetX) / m_ScaleY);
	}
	public SGSFCOMS.IGeometry Forward(SGSFCOMS.IGeometry pGeom)
	{
		if (pGeom == null)
			return null;
		pGeom = pGeom.Project(m_SptRef);
		pGeom.Transform((float)m_ScaleX, 0, 0, (float)m_ScaleY, (float)m_OffsetX, (float)m_OffsetY);
		return pGeom;
	}
	public SGSFCOMS.IGeometry Inverse(SGSFCOMS.IGeometry pGeom)
	{
		if (pGeom == null)
			return null;
		pGeom.Transform(1 / (float)m_ScaleX, 0, 0, 1 / (float)m_ScaleY, (float)(-m_OffsetX / m_ScaleX), (float)(-m_OffsetY / m_ScaleY));
		pGeom.SpatialReference = m_SptRef;
		return pGeom;
	}
}

public class SGWTileConfig : SGWConfig
{
	private int tileWidth;
	private int tileHeight;
	private int tileDepth;

	public int TileWidth { get { return tileWidth; } }
	public int TileHeight { get { return tileHeight; } }
	public int TileDepth { get { return tileDepth; } }

	public SGWTileConfig(double dLeft, double dTop, double dRight, double dBottom, 
		int nWidth, int nHeight, int nDepth) : base(dLeft, dTop, dRight, dBottom)
	{
		tileWidth = nWidth;
		tileHeight = nHeight;
		tileDepth = nDepth;
	}

	public SGWExtent GetExtent(string Serial)
	{
		Int64 dx = 0;
		Int64 dy = 0;
		for (int i = 0; i < Serial.Length; i++)
		{
			int a = int.Parse(Serial.Substring(i, 1));
			dx = dx * 2 + (a % 2);
			dy = dy * 2 + (int)(a / 2);
		}
		double et = Math.Pow(2, Serial.Length);
		double dLeft = m_Extent.Left + m_Extent.Width * dx / et;
		double dTop = m_Extent.Top + m_Extent.Height * dy / et;
		double dRight = m_Extent.Left + m_Extent.Width * (dx + 1) / et;
		double dBottom = m_Extent.Top + m_Extent.Height * (dy + 1) / et;
		return new SGWExtent(dLeft, dTop, dRight, dBottom);
	}
}