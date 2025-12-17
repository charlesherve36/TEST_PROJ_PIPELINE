using System;
using System.Collections.Generic;
using System.Web;
using System.Net;
using System.Xml;
using System.Text;
using System.Text.RegularExpressions;
using JsonLibrary;
using System.IO;
using System.Security;
using ICSharpCode.SharpZipLib.Zip;
using ICSharpCode.SharpZipLib.Core;
using System.Web.SessionState;
using System.Diagnostics;
using KmlLibrary;
using System.Threading;
using System.Globalization;
namespace SGSClient
{
    public class KmlProxy : IHttpHandler, IRequiresSessionState
    {
        HttpContext context;


        public void processResource(HttpContext context)
        {

            string fullPath = context.Server.MapPath(Path.Combine("downloads", context.Request["path"]));

            if (!File.Exists(fullPath))
                return;

            context.Response.WriteFile(fullPath);
        }

        public void ProcessRequest(HttpContext context)
        {

            Thread.CurrentThread.CurrentCulture = CultureInfo.CreateSpecificCulture("en-US");
            if (context.Request["type"] == "res")
            {
                processResource(context);
                return;
            }
            string uri = context.Request["url"];
            string callback = context.Request["jsonp"];
            this.context = context;
            //jw = new JsonWriter(false);

            if (context.Session["id"] == null)
            {
                context.Session["id"] = Guid.NewGuid().ToString().Replace("-", "").ToUpper();
            }

            context.Session["sub_req"] = Guid.NewGuid().ToString().Replace("-", "").ToUpper();
            Debug.WriteLine(context.Session["sub_req"]);
#if !DEBUG
            try
            {
#endif
                System.Net.HttpWebRequest req = (HttpWebRequest)System.Net.HttpWebRequest.Create(uri);
                HttpWebResponse response = (HttpWebResponse)req.GetResponse();
                ZipInputStream zipInputStream = new ZipInputStream(response.GetResponseStream());
                XmlDocument doc = new XmlDocument();
                if (response.ContentType == "application/vnd.google-earth.kmz")
                {
                    string currentPath = context.Server.MapPath("~/");
                    string download = Path.Combine(currentPath, "downloads");

                    if (!Directory.Exists(download))
                        Directory.CreateDirectory(download);
                    string newDir = Path.Combine(download, (string)context.Session["sub_req"]);
                    if (!Directory.Exists(newDir))
                        Directory.CreateDirectory(newDir);

                    ZipEntry zipEntry = zipInputStream.GetNextEntry();
                    while (zipEntry != null)
                    {
                        String entryFileName = zipEntry.Name;
                        byte[] buffer = new byte[4096];
                        String fullZipToPath = Path.Combine(newDir, entryFileName);
                        string directoryName = Path.GetDirectoryName(fullZipToPath);
                        if (directoryName.Length > 0)
                            Directory.CreateDirectory(directoryName);
                        using (FileStream streamWriter = File.Create(fullZipToPath))
                        {
                            StreamUtils.Copy(zipInputStream, streamWriter, buffer);
                            if (Path.GetExtension(entryFileName) == ".kml")
                            {
                                streamWriter.Position = 0;
                                doc.Load(streamWriter);
                            }
                        }
                        zipEntry = zipInputStream.GetNextEntry();
                    }
                }
                else
                {
                    doc.Load(response.GetResponseStream());
                }


                KmlSerializer kmlS = new KmlSerializer(doc);
                kmlS.Id = (string)context.Session["sub_req"];
                string json = kmlS.Serialize();

                if (!String.IsNullOrEmpty(callback))
                {
                    context.Response.ContentType = "application/javascript";
                    context.Response.Write(callback + "(" + json + ");");
                }
                else
                {
                    context.Response.ContentType = "application/json";
                    context.Response.Write(json);
                }
#if !DEBUG
            }
            catch (WebException)
            {
                outputErr("web exception", context);
            }
            catch (SecurityException)
            {
                outputErr("security exception", context);
            }
            catch (UriFormatException)
            {
                outputErr("invalid url", context);
            }
            catch (XmlException)
            {
                outputErr("invalid xml", context);
            }
            catch (Exception)
            {
                outputErr("unknown error", context);
            }
#endif
        }

        public void outputErr(string msg, HttpContext context)
        {
            string callback = context.Request["jsonp"];
            string errJson = "{\"error\":\"" + msg + "\"}";
            if (!String.IsNullOrEmpty(callback))
                context.Response.Write(callback + "(" + errJson + ");");
            else
                context.Response.Write(errJson);
        }

        public bool IsReusable
        {
            get
            {
                return false;
            }
        }
    }
}