<%@ Page Language="C#" Culture="en-US"%>
<script language="C#" runat="server" charset="utf-8">
	private void Page_Load(object sender, EventArgs e)
	{
		String ConfigFile = Request["ConfigFile"] as String;
		if (ConfigFile == null || ConfigFile == "")
			ConfigFile = "Config.xml";
		SGSConfig pCfg = Application[ConfigFile] as SGSConfig;
		if (pCfg == null)
		{
			String ConfigFilePath = Server.MapPath(ConfigFile);
			if (!System.IO.File.Exists(ConfigFilePath))
				return;
			pCfg = new SGSConfig(ConfigFilePath);
			Application[ConfigFile] = pCfg;
		}
		SGSAgent pAgt = new SGSAgent(this, pCfg);
		pAgt.Execute(false);
	}
</script>