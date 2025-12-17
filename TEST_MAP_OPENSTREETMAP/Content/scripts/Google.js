document.write('<script type="text/javascript" src="SgsClientJS/CoordSys.js"></script>');
document.write('<script type="text/javascript" src="SgsClientJS/Mercator.js"></script>');

function GoogleLayer(option)
{
	var Google_WGS84 = new HorizontalDatum(6378137.0, 0);
	
	var Map_Datum = Google_WGS84;
	var Map_Projection = new MercatorProjection(0, 0, 0, 1);
	var Map_Transform = null;
	
	var dVal = Map_Datum.SemiMajorAxis * Math.PI;
	var dRes = (dVal / 128);
	var dFac = 96 / 0.0254;
	var m_Scales = new Array();
	for (var i = 0 ; i < 19 ; i++, dRes /= 2)
		m_Scales.push({level:i,scale:dRes * dFac,resolution:dRes});
		
	this.getScales = function() { return m_Scales; };
	this.getBaseScaleX = function() { return 1 / m_Scales[0].resolution; };
	this.getBaseScaleY = function() { return -1 / m_Scales[0].resolution; };
	
	var pThis = this;
	var m_pMap = null;
	var m_Name = "Google";
	var m_Title = "Google";
	var m_dLeft = -dVal;
	var m_dTop = dVal;
	var m_dRight = dVal;
	var m_dBottom = -dVal;
	var m_Visible = true;

	var m_hNode = null;
    
	this.ndelete = false;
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
	var Google_Map = null;
	
	this.Initialize = function(pMap)
	{
	    if (option.key)
	    {
		    var script = document.createElement('script');
		    script.src = "https://maps.googleapis.com/maps/api/js?key=" + option.key + "&sensor=false";
		    script.onload = function ()
            {
                var myOptions = 
                {
	                mapTypeId: google.maps.MapTypeId.ROADMAP , 
	                zoom: 0, 
	                center: new google.maps.LatLng(0, 0), 
	                disableDefaultUI: true, 
	                draggable: false, 
	                keyboardShortcuts: false, 
	                disableDoubleClickZoom: true,
	                scrollwheel: false,
	                streetViewControl: false,
                };
                Google_Map = new google.maps.Map(m_hNode, myOptions);
                pThis.RebuildElement();
            };
		    document.head.appendChild(script);
	    }
	    else
	    {
		    alert("Doesn't has api key!");
		    return;
	    }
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
		m_hNode.style.visibility = (m_Visible ? "" : "hidden");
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
		pThis.ndelete = true;
	};

	this.UpdateElement = function()
	{
		if (pThis.getVisible() == false || !Google_Map)
			return;
			
		var nLvl = m_pMap.getTransformation().getMapLevel();
		if (Math.round(nLvl) != nLvl)
			return;
		nLvl = Math.round(Math.log(Google_WGS84.SemiMajorAxis * Math.PI * m_pMap.getScale()) / Math.LN2 - 7);
		var x = m_pMap.getCenterX();
		var y = m_pMap.getCenterY();
		var PT = new CPoint3(x, y, 0);
		PT = CoordinateTransform(Map_Datum, Map_Projection, Google_WGS84, null, Map_Transform, PT);
		Google_Map.panTo(new google.maps.LatLng(PT.Y, PT.X), 1);
		Google_Map.setZoom(nLvl);
	};
	
	this.RebuildElement = function()
	{
		if (pThis.getVisible() == false || !Google_Map)
			return;
		
		var nLvl = Math.round(Math.log(Google_WGS84.SemiMajorAxis * Math.PI * m_pMap.getScale()) / Math.LN2 - 7);
		var x = m_pMap.getCenterX();
		var y = m_pMap.getCenterY();
		var PT = new CPoint3(x, y, 0);
		PT = CoordinateTransform(Map_Datum, Map_Projection, Google_WGS84, null, Map_Transform, PT);
		Google_Map.setCenter(new google.maps.LatLng(PT.Y, PT.X), 1);
		Google_Map.setZoom(nLvl);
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