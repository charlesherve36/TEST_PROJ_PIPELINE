var ArcGISOnlines = {};
var ArcGISOnlinec = 0;
function ArcGISOnline(url, onloaded)
{
	var sid = "ArcGISOnline" + ArcGISOnlinec++;
	ArcGISOnlines[sid] = this;
	LoadScript(url + "?f=JSON&callback=ArcGISOnlines." + sid + ".jsonpCallback");
	this.jsonpCallback = function(data)
	{
		this.ServiceData = data;
		//data.currentVersion
		//data.serviceDescription
		//data.mapName
		//data.description
		//data.copyrightText
		//data.layers
		//data.layers[0].id
		//data.layers[0].name
		//data.layers[0].parentLayerId
		//data.layers[0].defaultVisibility
		//data.layers[0].subLayerIds
		//data.layers[0].minScale
		//data.layers[0].maxScale
		//data.tables
		//data.spatialReference.wkid
		//data.singleFusedMapCache
		//data.initialExtent
		//data.units
		//data.supportedImageFormatTypes
		//data.tileInfo
		//data.tileInfo.rows
		//data.tileInfo.cols
		//data.tileInfo.dpi
		//data.tileInfo.format
		//data.tileInfo.compressionQuality
		//data.tileInfo.origin
		//data.tileInfo.spatialReference
		//data.tileInfo.lods
		//data.tileInfo.lods[0].level
		//data.tileInfo.lods[0].resolution
		//data.tileInfo.lods[0].scale
		//data.documentInfo
		//data.documentInfo.Title
		//data.documentInfo.Author
		//data.documentInfo.Comments
		//data.documentInfo.Subject
		//data.documentInfo.Category
		//data.documentInfo.Keywords
		//data.documentInfo.Credits
		//data.capabilities
		
		var m_BaseScale = 1;
		var m_Extent = {xmin:0,ymin:0,xmax:0,ymax:0};
		var m_Origin = {x:0,y:0};
		var m_Scales = null;
		var m_Width = 256;
		var m_Height = 256;
		m_Extent = this.ServiceData.fullExtent;
		if (this.ServiceData != null && this.ServiceData.tileInfo != null)
		{
			m_Origin = this.ServiceData.tileInfo.origin;
			m_Width =  this.ServiceData.tileInfo.cols;
			m_Height =  this.ServiceData.tileInfo.rows;
			if (this.ServiceData.tileInfo.lods.length > 0)
			{
				m_BaseScale = 1 / this.ServiceData.tileInfo.lods[0].resolution;
				m_Scales = this.ServiceData.tileInfo.lods;
			}
		}
		
		Inherit(this, new MapTiledLayer(data.documentInfo.Title, "", {
			Extent:new MapEnvelope(m_Extent.xmin, m_Extent.ymax, m_Extent.xmax, m_Extent.ymin),
			Origin:new MapPoint(m_Origin.x, m_Origin.y),
			Width:m_Width,
			Height:m_Height,
			Scales:m_Scales
		}));
	
		this.getTileUrl = function(s, x, y)
		{
			return url + "/tile/" + s + "/" + (-y-1) + "/" + x;
		};
		
		this.getResourceUrl = function()
		{
			return null;
		};
		
		if (onloaded)
			onloaded.call(this);
	}
}
