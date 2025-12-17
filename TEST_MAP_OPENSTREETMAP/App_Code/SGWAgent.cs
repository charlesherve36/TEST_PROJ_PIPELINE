using System;
using System.Web;
using System.Web.UI;
using System.Web.SessionState;
using System.Reflection;

public class SGWAgent
{
	protected Page m_Page = null;
	//protected HttpApplication Application { get { return m_Page.Application; } }
	protected HttpServerUtility Server { get { return m_Page.Server; } }
	protected HttpRequest Request { get { return m_Page.Request; } }
	protected HttpResponse Response { get { return m_Page.Response; } }
	protected HttpSessionState Session { get { return m_Page.Session; } }
	//static SGSConfig pCfg = null;
	public SGWAgent(Page pg)
	{
		m_Page = pg;
	}

	public virtual object Execute(bool UseDefault)
	{
		Response.Charset = "utf-8";
		string MethodName = Request.PathInfo;
		if (MethodName == null || MethodName == "")
		{
			Default();
			return null;
		}

		MethodName = MethodName.Substring(1);
		Type t = this.GetType();
		MethodInfo m = t.GetMethod(MethodName);
		if (m == null)
		{
			if (!UseDefault)
				throw new Exception("Can't Find Method Name");
			Default();
		}

		return m.Invoke(this, null);
	}

	public virtual void Default()
	{
		Response.Write("Default");
	}
}