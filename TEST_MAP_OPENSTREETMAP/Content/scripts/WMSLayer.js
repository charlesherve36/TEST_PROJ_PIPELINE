(function()
{
	var ows = "http://www.opengis.net/ows/1.1";
	var gml = "http://www.opengis.net/gml";
	var xlink = "http://www.w3.org/1999/xlink";
	var wms = "*";
	
	sg.layers.WMSLayerInfo = sg.Class.extend(
	{
		initialize: function(param)
		{
			if (!param)
				return;
			for (p in param)
				this[p] = param[p];
		}
	});
	sg.layers.WMSLayer = sg.layers.DynamicLayer.extend(
	{
		url: null,
		visibleLayers: null,
		transparent: "false",
		initialize: function(url, options)
		{
			sg.layers.DynamicLayer.prototype.initialize.apply(this);
			this.title = "WMS Layer";
			this.name = "WMSLayer";
			this.visibleLayers = [];
			
			if (!url)
				throw "WMS Service url is not defined";
			if (options.resourceInfo)
				this.resourceInfo = options.resourceInfo;
			if (options.visibleLayers)
				this.visibleLayers = options.visibleLayers;
			if (typeof options.transparent == "boolean")
				this.transparent = options.transparent === true ? "true" : "false";
			this.url = url;
			
			if (!this.resourceInfo)
				this.getCapabilities(this.url);
		},
		getCapabilities: function(url)
		{
			var self = this;
			var req = {
				async: false,
				complete: function(e)
				{
					var xmlDoc = sg.parseXML(e.responseText);
					try
					{
						self.parseCapabilities(xmlDoc);
					}
					catch (error)
					{
						self.loadError = new Error("Failed to parse wmts capability");
					}
				},
				error: function(e)
				{
					self.loadError = new Error("Failed to load wmts capability");
				}
			};
			if (url[url.length - 1] != "?")
				url += "?";
			url += "SERVICE=WMS&REQUEST=GetCapabilities";
			url = sg.settings.proxy + "?url=" + encodeURIComponent(url);
			sg.request.get(url, req);
		},
		parseLayer: function(node)
		{
			var layerNodes = node.getElementsByTagNameNS(wms, "Layer");
			var layers;
			var self = this;
			for (var n = 0 ; n < layerNodes.length ; n++)
			{
				var layerNode = layerNodes[n];
				if (layerNode.parentNode !== node)
					continue;
				if (!layers)
					layers = [];
				var layer = {};
				var title = layerNode.getElementsByTagNameNS(wms, "Title")[0].firstChild.nodeValue;
				layer.title = title;
				var nameNodes = layerNode.getElementsByTagNameNS(wms, "Name");
				if (nameNodes.length)
				{
					for (var m = 0 ; m < nameNodes.length ; m++)
					{
						var nameNode = nameNodes[m];
						if (nameNode.parentNode == layerNode)
						{
							layer.name = nameNodes[m].firstChild.nodeValue;
							break;
						}
					}
				}
				layer.layers = self.parseLayer(layerNode);
				layers.push(layer);
			}
			return layers;
		},
		parseCapabilities: function(xml)
		{
			if (!xml)
				return;
			var self = this;
			var docElem = xml.documentElement;
			this.serviceInfo = {};
			var version = docElem.getAttribute("version");
			this.serviceInfo.version = version;
			var capabilityNode = docElem.getElementsByTagNameNS(wms, "Capability")[0];
			var requestNode = capabilityNode.getElementsByTagNameNS(wms, "Request")[0];
			var getMapNode = requestNode.getElementsByTagNameNS(wms, "GetMap")[0];
			var firstFormatNode = getMapNode.getElementsByTagNameNS(wms, "Format")[0];
			var firstFormat = firstFormatNode.firstChild.nodeValue;
			var layerNodes = capabilityNode.getElementsByTagNameNS(wms, "Layer");
			var layers = this.parseLayer(capabilityNode);
			this.serviceInfo.layers = layers;
			this.resourceInfo = {version: this.serviceInfo.version, style: ""};
			
			var foreachLayer = function(o)
			{
				if (o.name)
				{
					self.visibleLayers.push(o.name);
					return;
				}
				if (o.layers)
				{
					for (var l = 0 ; l < o.layers.length ; l++)
					{
						var layer = o.layers[l];
						if (layer.name)
						{
							self.visibleLayers.push(layer.name);
							return;
						}
						foreachLayer(layer);
					}
				}
			};
			if (!this.visibleLayers.length)
				foreachLayer(this.serviceInfo);
		},
		imageFormat: "image/png",
		getImageUrl: function(extent, width, height, callback)
		{
			if (!this.resourceInfo)
				return null;
			var imgUrl = this.url + "?SERVICE=WMS&REQUEST=GetMap" + "&FORMAT=" + this.imageFormat + "&VERSION=" + (this.resourceInfo.version ? this.resourceInfo.version : "1.3.0");
			var layers = "";
			for (var l = 0 ; l < this.visibleLayers.length ; l++)
			{
				var li = this.visibleLayers[l];
				layers += li + ",";
			}
			
			if (layers && layers[layers.length - 1] == ",")
				layers = layers.substring(0, layers.length - 1);
			imgUrl += "&LAYERS=" + layers;
			imgUrl += "&WIDTH=" + width;
			imgUrl += "&HEIGHT=" + height;
			imgUrl += "&TRANSPARENT=" + this.transparent;
			var bbox = extent.xmin + "," + extent.ymin + "," + extent.xmax + "," + extent.ymax;
			imgUrl += "&BBOX=" + bbox;
			var srs = "CRS";
			
			if (this.resourceInfo.version && this.resourceInfo.version !== "1.3.0")
				srs = "SRS";
			
			if (this.spatialReference)
				imgUrl += "&" + srs + "=EPSG:" + this.spatialReference.wkid;
			
			imgUrl += "&STYLES=" + (this.resourceInfo.style ? this.resourceInfo.style : "");
			
			if (callback)
				callback.call(this, imgUrl);
			
			return imgUrl;
		}
	});
})();