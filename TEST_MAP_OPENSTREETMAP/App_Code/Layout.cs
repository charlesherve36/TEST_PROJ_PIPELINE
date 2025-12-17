using System;
using System.Collections.Generic;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using System.Xml;
using System.Net;
using System.Text;

namespace SGSClient
{
    public partial class Layout : System.Web.UI.Page
    {
        public double left, top, right, bottom;
        public string legends;
        public bool UseCompass = true;
        public bool UseScaleBar = true;
        public bool UseLegends = true;
        public string scale;
        public string cx, cy;
        public string title;
        public string layers;
        public string layout;
        public string unit;
        public string mapData;
        public string template = "por_stack_lb";
        public string scaleDigit = "3";
        protected void Page_Load(object sender, EventArgs e)
        {
            string agentUrl = "";
            try
            {
                legends = Request["legends"];
                scale = Request["scale"];
                title = Request["title"];
                layers = Request["layers"];
                layout = Request["layout"];
                mapData = Request["mapData"];
                UseLegends = Request["UseLegends"] == null || Request["UseLegends"] == "False" || Request["UseLegends"] == "false" || Request["UseLegends"] == "off" ? false : true;
                scaleDigit = Request["scaleDigit"];
                if (Request["template"] != null)
                    template = Request["template"];
                agentUrl = new System.Uri(Page.Request.Url, ResolveClientUrl("~/Agent.aspx")).AbsoluteUri;
                string xmlStr;
                using (WebClient wc = new WebClient())
                {
                    byte[] data = wc.DownloadData(agentUrl);
                    xmlStr = Encoding.UTF8.GetString(data);
                }
                XmlDocument xmlDoc = new XmlDocument();
                xmlDoc.LoadXml(xmlStr);

                XmlNode unitNode = xmlDoc.DocumentElement.SelectSingleNode("Infomation/Unit/text()");
                unit = unitNode != null ? unitNode.Value : "";
                string[] cter = Request["center"].Split(',');
                cx = cter[0];
                cy = cter[1];
            }
            catch (Exception)
            {
                Response.Write("Missing or Invalid parameter");
                return;
            }
        }
    }
}