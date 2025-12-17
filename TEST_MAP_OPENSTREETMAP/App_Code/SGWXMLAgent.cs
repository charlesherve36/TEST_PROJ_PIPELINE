using System;
using System.Xml;
using System.Web;
using System.Collections.Generic;
using System.Globalization;

public class XMLAgent
{
	public static XmlElement CreateElement(XmlElement pXml, string tagName)
	{
		if (pXml == null)
			return null;
		XmlElement pXmlEnv = pXml.OwnerDocument.CreateElement(XmlConvert.EncodeName(tagName));
		pXml.AppendChild(pXmlEnv);
		return pXmlEnv;
	}
	public static XmlElement SelectSingleNode(XmlElement pXml, string tagName)
	{
		if (pXml == null)
			return null;
		return pXml.SelectSingleNode(tagName) as XmlElement;
	}

	public static XmlNodeList GetElements(XmlElement pXml, string tagName)
	{
		if (pXml == null)
			return null;
		return pXml.GetElementsByTagName(tagName);
	}

	public static void ExportEnvelope(XmlElement pXml, double dLeft, double dTop, double dRight, double dBottom)
	{
		if (pXml == null)
			return;
		pXml.SetAttribute("Left", FromDouble(dLeft));
		pXml.SetAttribute("Top", FromDouble(dTop));
		pXml.SetAttribute("Right", FromDouble(dRight));
		pXml.SetAttribute("Bottom", FromDouble(dBottom));
	}

	public static void OutputXML(XmlDocument result, HttpRequest Request, HttpResponse Response)
	{
		if (Request["Format"] == "JSON")
		{
			//"application/json"
			Response.ContentType = "text/javascript";
			Response.Write("var " + result.DocumentElement.Name + " = {");
			OutputXMLNode(result.DocumentElement, Request, Response);
			Response.Write("};");
		}
		else
		{
			Response.ContentType = "text/xml";
			result.Save(Response.OutputStream);
		}
	}

	public static void OutputXMLNode(XmlElement pElem, HttpRequest Request, HttpResponse Response)
	{
		bool b = false;
		foreach (XmlAttribute att in pElem.Attributes)
		{
			if (b)
			{
				Response.Write(",");
			}
			b = true;
			Response.Write(att.Name + ":\"" + att.Value + "\"");
		}
		List<string> m_Tags = new List<string>();
		foreach (XmlElement node in pElem.ChildNodes)
		{
			if (m_Tags.IndexOf(node.Name) >= 0)
				continue;
			XmlNodeList pList = pElem.GetElementsByTagName(node.Name);
			if (pList.Count > 1)
			{
				Response.Write(node.Name + ":[");
				foreach (XmlElement node2 in pList)
				{
					if (b)
					{
						Response.Write(",");
					}
					b = true;
					Response.Write("{");
					OutputXMLNode(node2, Request, Response);
					Response.Write("}");
				}
				Response.Write("]");
			}
			else
			{
				if (b)
				{
					Response.Write(",");
				}
				b = true;
				Response.Write(node.Name + ":{");
				OutputXMLNode(node, Request, Response);
				Response.Write("}");
			}

			m_Tags.Add(node.Name);
		}
	}
	public static double GetDouble(string strVal, double defaultVal)
	{
		if (strVal == null || strVal == "")
			return defaultVal;
		try
		{
			return double.Parse(strVal, CultureInfo.InvariantCulture);
		}
		catch (Exception) {}
		return defaultVal;
	}
	public static string FromDouble(double Val)
	{
		return Val.ToString(CultureInfo.InvariantCulture);
	}
}