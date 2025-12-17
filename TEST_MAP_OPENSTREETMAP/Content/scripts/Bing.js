document.write('<script type="text/javascript" src="scripts/CoordSys.js"></script>');
document.write('<script type="text/javascript" src="scripts/Mercator.js"></script>');
document.write('<script type="text/javascript" src="http://ecn.dev.virtualearth.net/mapcontrol/mapcontrol.ashx?v=7.0"></script>');

function BingLayer(credentials)
{
	var Web_WGS84 = new HorizontalDatum(6378137.0, 0);
	
	var Map_Datum = Web_WGS84;//new HorizontalDatum(6378137, 1/298.257222101);
	var Map_Projection = new MercatorProjection(0, 0, 0, 1);//new TransverseMercatorProjection(121, 250000, 0, 0, 0.9999);
	var Map_Transform = null;//new GeographicTransform(-750.739, -359.515, -180.510, 0.00003863, 0.00001721, 0.00000197, 0.99998180);
	
	var dVal = Map_Datum.SemiMajorAxis * Math.PI;
	var dRes = (dVal / 128);
	var dFac = 96 / 0.0254;
	var m_Scales = new Array();
	for (var i = 0 ; i < 19 ; i++, dRes /= 2)
		m_Scales.push({level:i,scale:dRes * dFac,resolution:dRes});
		
	this.getScales = function() { return m_Scales; }
	this.getBaseScaleX = function() { return 1 / m_Scales[0].resolution; }
	this.getBaseScaleY = function() { return -1 / m_Scales[0].resolution; }
	
	var pThis = this;
	var m_pMap = null;
	var m_Name = "Bing";
	var m_Title = "Bing";
	var m_dLeft = -dVal;
	var m_dTop = dVal;
	var m_dRight = dVal;
	var m_dBottom = -dVal;
	var m_Visible = true;

	var m_hNode = null;
	
	this.getName = function() {return m_Name;};
	this.putName = function(newVal) {m_Name = newVal;};
	this.getTitle = function() {return m_Title;};
	this.putTitle = function(newVal) {m_Title = newVal;};
	this.getVisible = function() {return m_Visible;};
	this.putVisible = function(newVal) {m_Visible = newVal; if (m_hNode) m_hNode.style.visibility = (newVal ? "" : "hidden");};
	
	this.getLeft = function() {return m_dLeft;};
	this.getTop = function() {return m_dTop;};
	this.getRight = function() {return m_dRight;};
	this.getBottom = function() {return m_dBottom;};
	this.getExtent = function() { return new MapEnvelope(m_dLeft, m_dTop, m_dRight, m_dBottom); }
	var Bing_Map = null;
	
	this.Initialize = function(pMap)
	{
		m_pMap = pMap;
		var pNode = m_pMap.getHObject();
		m_hNode = pNode.ownerDocument.createElement("div");
		pNode.appendChild(m_hNode);
		m_hNode.galleryImg = false;
		m_hNode.hideFocus = true;
		m_hNode.style.MozUserSelect = "none";
		m_hNode.border = "0px";
		m_hNode.style.position = "absolute";
		m_hNode.style.width = "100%";
		m_hNode.style.height = "100%";
		m_hNode.style.visibility = (m_Visible ? "" : "hidden")

		var myOptions = {
			credentials: credentials,
			mapTypeId: Microsoft.Maps.MapTypeId.road,
			zoom: 0,
			center: new Microsoft.Maps.Location(0, 0),
			disableKeyboardInput: true,
			disableMouseInput: true,
			disableTouchInput: true,
			disableUserInput: true,
			enableClickableLogo: false,
			enableSearchLogo: false,
			showBreadcrumb: false,
			showDashboard: false,
			showMapTypeSelector: false,
			showScalebar: false
		};
		Bing_Map = new Microsoft.Maps.Map(m_hNode,myOptions);
	};
	
	this.RemoveSelf = function()
	{
		if (m_hNode == null)
			return;
		if (m_pMap != null)
		{
			var pNode = m_pMap.getHObject();
			pNode.removeChild(m_hNode);
		}
		m_hNode = null;
	};

	this.UpdateElement = function()
	{
		if (pThis.getVisible() == false)
			return;
		var nLvl = m_pMap.getTransformation().getMapLevel();
		if (Math.round(nLvl) != nLvl)
			return;
		nLvl = Math.round(Math.log(Web_WGS84.SemiMajorAxis * Math.PI * m_pMap.getScale()) / Math.LN2 - 7);
		var x = m_pMap.getCenterX();
		var y = m_pMap.getCenterY();
		var PT = new CPoint3(x, y, 0);
		PT = CoordinateTransform(Map_Datum, Map_Projection, Web_WGS84, null, Map_Transform, PT);

		var options = Bing_Map.getOptions();
		options.zoom = nLvl;
		options.center = new Microsoft.Maps.Location(PT.Y, PT.X);
		options.animate = false;
		Bing_Map.setView(options);
	};
	
	this.RebuildElement = function()
	{
		if (pThis.getVisible() == false)
			return;
		var nLvl = Math.round(Math.log(Web_WGS84.SemiMajorAxis * Math.PI * m_pMap.getScale()) / Math.LN2 - 7);
		var x = m_pMap.getCenterX();
		var y = m_pMap.getCenterY();
		var PT = new CPoint3(x, y, 0);
		PT = CoordinateTransform(Map_Datum, Map_Projection, Web_WGS84, null, Map_Transform, PT);
		
		var options = Bing_Map.getOptions();
		options.zoom = nLvl;
		options.center = new Microsoft.Maps.Location(PT.Y, PT.X);
		Bing_Map.setView(options);
	};
	
	var pLyrProperties = function(tEvent) 
	{
		var pElem = tEvent.srcElement? tEvent.srcElement : tEvent.target;
		if (pElem.tagName == "INPUT") 
		{
			this.putVisible(pElem.checked);
			this.RebuildElement();
		}
	};
}