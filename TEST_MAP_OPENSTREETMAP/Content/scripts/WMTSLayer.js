(function()
{
	var ows = "http://www.opengis.net/ows/1.1";
	var gml = "http://www.opengis.net/gml";
	var xlink = "http://www.w3.org/1999/xlink";
	var wmts = "http://www.opengis.net/wmts/1.0";
	var pixelDistance = 2.8E-4;
	
	sg.layers.WMTSLayerInfo = sg.Class.extend(
	{
		initialize: function(param)
		{
			if (!param)
				return;
			for (p in param)
				this[p] = param[p];
		}
	});
	sg.layers.WMTSLayer = sg.layers.TiledLayer.extend(
	{
		url: null,
		resourceInfo: null,
		layerInfo: null,
		initialize: function(url, options)
		{
			sg.layers.TiledLayer.prototype.initialize.apply(this, arguments);
			this.name = "WMTSLayer";
			this.title = "WMTS Layer";
			if (!sg.isString(url))
				return;
			this.url = url;
			if (options)
			{
				if (options.resourceInfo)
					this.resourceInfo = options.resourceInfo;
				if (options.layerInfo)
				{
					this.layerInfo = options.layerInfo;
					this.tileInfo = this.layerInfo.tileInfo;
					this.extent = this.layerInfo.fullExtent;
				}
				if (options.serviceMode)
					this.serviceMode = options.serviceMode;
				if (options.initialExtent)
					this.initializeExtent = options.initializeExtent;
				if (options.fullExtent)
				{
					this.fullExtent = options.fullExtent;
					this.extent = this.fullExtent;
				}
			}
			if (!this.resourceInfo)
				this.getCapabilities(this.url);
		},
		getCapabilities: function(url)
		{
			var that = this;
			var req = {
				async: false,
				complete: function(e)
				{
					var xmlDoc = sg.parseXML(e.responseText);
					try
					{
						that.parseCapabilities(xmlDoc);
					}
					catch (error)
					{
						that.loadError = new Error("Failed to parse wmts capability");
					}
				},
				error: function(e)
				{
					that.loadError = new Error("Failed to load wmts capability");
				}
			};
			if (url[url.length - 1] != "?")
				url += "?";
			url += "SERVICE=WMTS&VERSION=1.0.0&REQUEST=GetCapabilities";
			url = sg.settings.proxy + "?url=" + encodeURIComponent(url);
			sg.request.get(url, req);
		},
		parseCapabilities: function(xml)
		{
			var self = this;
			this.serviceInfo = {};
			this.serviceInfo.layers = [];
			var contentNode = FindXMLFirstNodeByTagNameNs(xml.documentElement, wmts, "Contents");
			var layers = FindXMLNodeByTagNameNs(contentNode, wmts, "Layer");
			sg.forEach(layers, function(layer)
			{
				if (layer.parentNode != contentNode)
					return;
				var lyr = {};
				var identifier = FindXMLFirstNodeFirstChildNodeValueByTagNameNs(layer, ows, "Identifier");
				var tileMatrixSetLinks = FindXMLNodeByTagNameNs(layer, wmts, "TileMatrixSetLink");
				lyr.identifier = identifier;
				lyr.tileMatrixSetLinks = [];
				
				var tlength = tileMatrixSetLinks.length;
				for (var i = 0 ; i < tlength ; i++)
				{
					var tileMatrixSetLink = {};
					tileMatrixSetLink.tileMatrixSet = FindXMLFirstNodeFirstChildNodeValueByTagNameNs(tileMatrixSetLinks[i], wmts, "TileMatrixSet");
					lyr.tileMatrixSetLinks.push(tileMatrixSetLink);
				}
				var templateNodes = FindXMLNodeByTagNameNs(layer, wmts, "ResourceURL ");
				if (templateNodes.length)
					lyr.resourceUrl = templateNodes[0].firstChild.nodeValue;
				self.serviceInfo.layers.push(lyr);
			});
			this.serviceInfo.tileMatrixSets = [];
			var tmss = FindXMLNodeByTagNameNs(contentNode, wmts, "TileMatrixSet");
			
			sg.forEach(tmss, function(tms)
			{
				if (tms.parentNode != contentNode)
					return;
				var tileMatrixSet = {};
				tileMatrixSet.identifier = FindXMLFirstNodeFirstChildNodeValueByTagNameNs(tms, ows, "Identifier");
				tileMatrixSet.supportedCRS = FindXMLFirstNodeFirstChildNodeValueByTagNameNs(tms, ows, "SupportedCRS");
				var tileMatrices = FindXMLNodeByTagNameNs(tms, wmts, "TileMatrix");
				tileMatrixSet.tileMatrices = [];
				sg.forEach(tileMatrices, function(tm)
				{
					if (tm.parentNode != tms)
						return;
					var tileMatrix = {};
					tileMatrix.identifier = FindXMLFirstNodeFirstChildNodeValueByTagNameNs(tm, ows, "Identifier");
					var topLeftCorner = FindXMLFirstNodeFirstChildNodeValueByTagNameNs(tm, wmts, "TopLeftCorner");
					var tl = topLeftCorner.split(" ");
					tileMatrix.topLeftCorner = new sg.geometry.Point(parseFloat(tl[0]), parseFloat(tl[1]));
					tileMatrix.tileWidth = parseInt(FindXMLFirstNodeFirstChildNodeValueByTagNameNs(tm, wmts, "TileWidth"));
					tileMatrix.tileHeight = parseInt(FindXMLFirstNodeFirstChildNodeValueByTagNameNs(tm, wmts, "TileHeight"));
					tileMatrix.matrixWidth = parseInt(FindXMLFirstNodeFirstChildNodeValueByTagNameNs(tm, wmts, "MatrixWidth"));
					tileMatrix.matrixHeight = parseInt(FindXMLFirstNodeFirstChildNodeValueByTagNameNs(tm, wmts, "MatrixHeight"));
					tileMatrix.scaleDenominator = parseFloat(FindXMLFirstNodeFirstChildNodeValueByTagNameNs(tm, wmts, "ScaleDenominator"));
					tileMatrixSet.tileMatrices.push(tileMatrix);
				});
				self.serviceInfo.tileMatrixSets.push(tileMatrixSet);
			});
			this.resourceInfo = {version: xml.documentElement.getAttribute("version")};
			this.serviceInfo.version = this.resourceInfo.version;
			var layer = null;
			
			var slength = this.serviceInfo.layers.length;
			for (var i = 0 ; i < slength ; i++)
			{
				if (this.layerInfo.identifier == this.serviceInfo.layers[i].identifier)
					layer = this.serviceInfo.layers[i];
			}
			if (layer)
			{
				var tlength = this.serviceInfo.tileMatrixSets.length;
				for (var k = 0 ; k < tlength ; k++)
				{
					var tms = this.serviceInfo.tileMatrixSets[k];
					if (tms.identifier == this.layerInfo.tileMatrixSet)
					{
						var ti = {"dpi":90.71428571428571};
						var lods = [];
						var ttlength = tms.tileMatrices.length;
						for (var l = 0 ; l < ttlength ; l++)
						{
							var tm = tms.tileMatrices[l];
							var lod = {
								"level": tm.identifier,
								"scale": tm.scaleDenominator,
								"resolution": pixelDistance * tm.scaleDenominator,
								"origin": tm.topLeftCorner,
								"matrixWidth": tm.matrixWidth,
								"matrixHeight": tm.matrixHeight
							};
							lods.push(lod);
						}
						ti.lods = lods;
						this.tileInfo = new sg.layers.TileInfo(ti);
						break;
					}
				}
			}
			this.trigger("load");
			if (this.map)
			{
				this.addTiles();
				this.UpdateElement();
			}
		},
		format: "image/png",
		serviceMode: "KVP",
		getTileUrl: function(s, x, y)
		{
			if (!this.layerInfo || !this.tileInfo)
				return null;
			
			if (s >= this.tileInfo.lods.length)
				return null;
			var lod = this.tileInfo.lods[s];
			if (x < 0 || x >= lod.matrixWidth)
				return null;
			if (y < 0 || y >= lod.matrixHeight)
				return null;
			var url = "";
			if (this.serviceMode == "KVP")
			{
				url = this.url;
				if (url[url.length - 1] != "?")
					url += "?";
				url += "SERVICE=WMTS&REQUEST=GetTile" + "&VERSION=" + encodeURIComponent(this.resourceInfo.version) + "&LAYER=" + encodeURIComponent(this.layerInfo.identifier) + "&TILEMATRIXSET=" + encodeURIComponent(this.layerInfo.tileMatrixSet) + "&TILEMATRIX=" + encodeURIComponent(this.tileInfo.lods[s].level) + "&TILEROW=" + y + "&TILECOL=" + x;
				var style = "default";
				if (this.layerInfo.style)
					style = this.layerInfo.style;
				url += "&STYLE=" + style;
				url += "&FORMAT=" + encodeURIComponent(this.format);
			}
			return url;
		}
	});
})();