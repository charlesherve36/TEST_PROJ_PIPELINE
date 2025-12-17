using System;
using System.Collections.Generic;
using System.Web;
using System.IO;

namespace ServerUltra
{
    /// <summary>
    ///proxy 的摘要描述
    /// </summary>
    public class proxy : IHttpHandler
    {
        private static string PROXY_REFERER = "http://localhost/proxy/proxy.ashx";

        public void ProcessRequest(HttpContext context)
        {
            byte[] postBody = getRequestBody(context);
            try
            {
                System.Net.WebResponse response = getTargetResponse(context, context.Request["url"], postBody);
                writeBack(response, context.Response);
            }
            catch (Exception exc)
            {
                context.Response.Write("{\"error\":\"" + exc.Message + "\"}");
            }
        }

        private byte[] getRequestBody(HttpContext context)
        {
            if (context.Request.InputStream.Length > 0)
            {
                byte[] bytes = new byte[context.Request.InputStream.Length];
                context.Request.InputStream.Read(bytes, 0, (int)context.Request.InputStream.Length);
                return bytes;
            }
            return new byte[0];
        }

        private System.Net.WebResponse getTargetResponse(HttpContext context, string uri, byte[] postBody)
        {
            return
                postBody.Length > 0 ?
                postRequest(uri, postBody, "POST", context.Request.Headers["referer"], context.Request.ContentType) :
                getRequest(uri, context.Request.HttpMethod);
        }


        private System.Net.WebResponse postRequest(string uri, byte[] bytes, string method, string referer, string contentType)
        {
            System.Net.HttpWebRequest req = (System.Net.HttpWebRequest)System.Net.HttpWebRequest.Create(uri);
            req.ServicePoint.Expect100Continue = false;
            req.Referer = referer;
            req.Method = method;
            if (bytes != null && bytes.Length > 0 || method == "POST")
            {
                req.Method = "POST";
                req.ContentType = string.IsNullOrEmpty(contentType) ? "application/x-www-form-urlencoded" : contentType;
                if (bytes != null && bytes.Length > 0)
                    req.ContentLength = bytes.Length;
                using (Stream outputStream = req.GetRequestStream())
                {
                    outputStream.Write(bytes, 0, bytes.Length);
                }
            }
            return req.GetResponse();
        }


        private System.Net.WebResponse getRequest(string uri, string method)
        {
            byte[] bytes = null;
            String contentType = null;

            if (method.Equals("POST"))
            {
                String[] uriArray = uri.Split('?');

                if (uriArray.Length > 1)
                {
                    contentType = "application/x-www-form-urlencoded";
                    String queryString = uriArray[1];

                    bytes = System.Text.Encoding.UTF8.GetBytes(queryString);
                }
            }

            return postRequest(uri, bytes, method, PROXY_REFERER, contentType);
        }

        private bool writeBack(System.Net.WebResponse targetResponse, HttpResponse localResponse)
        {
            if (targetResponse != null)
            {
                localResponse.ContentType = targetResponse.ContentType;
                using (Stream byteStream = targetResponse.GetResponseStream())
                {
                    if (targetResponse.ContentType.Contains("text") ||
                        targetResponse.ContentType.Contains("json") ||
                        targetResponse.ContentType.Contains("xml"))
                    {
                        using (StreamReader sr = new StreamReader(byteStream))
                        {
                            string strResponse = sr.ReadToEnd();
                            localResponse.Write(strResponse);
                        }
                    }
                    else
                    {
                        localResponse.CacheControl = "no-cache";
                        byte[] buffer = new byte[32768];
                        int read;
                        while ((read = byteStream.Read(buffer, 0, buffer.Length)) > 0)
                        {
                            localResponse.OutputStream.Write(buffer, 0, read);
                        }
                        localResponse.OutputStream.Close();
                    }
                    targetResponse.Close();
                }
            }
            return false;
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