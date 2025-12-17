(function()
{
	var ows = "http://www.opengis.net/ows/1.1";
	var gml = "http://www.opengis.net/gml";
	var xlink = "http://www.w3.org/1999/xlink";
	var wmts = "http://www.opengis.net/wmts/1.0";
	var sgs = "http://www.supergeo.com.tw/gml";
	var gmlsplit = /[, ]/;
	var pixelDistance = 2.8E-4;
	
	sg.layers.VectorTiledLayerInfo = sg.Class.extend(
	{
		initialize: function(param)
		{
			if (!param)
				return;
			for (p in param)
				this[p] = param[p];
		}
	});
	
	sg.layers.VectorTiledLayer = sg.GraphicsLayer.extend(
	{
		url: null,
		resourceInfo: null,
		layerInfo: null,
		initialize: function(url, options)
		{
			sg.GraphicsLayer.prototype.initialize.call(this);
			this.name = "VectorTiledLayer";
			this.title = options.layerInfo.identifier;
			this.session = new Date;
			this.url = url;
			this.vectortiles = new sg.layers.VectorInfoTiles(url, options, this);
			this.intiles = false;
		},
		Initialize: function(mapbase)
		{
			sg.GraphicsLayer.prototype.Initialize.call(this, mapbase);
			mapbase.AddLayer(this.vectortiles);
		},
		definitionExpression: "1 = 1",
		getFeatureTile: function(tile)
		{
			var url = tile.url;
			var self = this;
			var req = {
				async: true,
				complete: function(e)
				{
					var xmlDoc = sg.parseXML(e.responseText);
					try
					{
						self.getFeature(xmlDoc, tile);
					}
					catch (error)
					{
						self.loadError = new Error("Failed to parse VectorTiledLayer capability");
					}
				},
				error: function(e)
				{
					self.loadError = new Error("Failed to load VectorTiledLayer capability");
				}
			};
			url = sg.settings.proxy + "?url=" + encodeURIComponent(url);
			tile.req = sg.request.ajax(url, req);
		},
		getFeature: function(xml, tile)
		{
			if (!xml || !xml.documentElement)
				return;

			var self = this;
			var features = xml.documentElement.getElementsByTagNameNS(gml, "featureMember");
			
			var featureslength = features.length;
			for (var i = 0 ; i < featureslength ; i++)
			{
				var feature = features[i];
				var fid = FindXMLNodeByTagNameNs(feature, sgs, "Feature")[0].getAttribute("FID");
				var fidcheck = this.checkgid(fid);
				if (fidcheck)
					continue;
				
				var multiPoint = FindXMLNodeByTagNameNs(feature, gml, "MultiPoint");
				var multiLine = FindXMLNodeByTagNameNs(feature, gml, "MultiLineString");
				var multiPolygon = FindXMLNodeByTagNameNs(feature, gml, "MultiPolygon");
				var point = FindXMLNodeByTagNameNs(feature, gml, "Point");
				var line = FindXMLNodeByTagNameNs(feature, gml, "LineString");
				var polygon = FindXMLNodeByTagNameNs(feature, gml, "Polygon");
				
				var geometrys = FindXMLNodeByTagNameNs(feature, gml, "coordinates");
				var wkt = "";
				var type = "LineString";
				if (multiPolygon.length > 0)
					wkt = this.MultiGeomToWkt("MultiPolygon", geometrys);
				else if (multiLine.length > 0)
					wkt = this.MultiGeomToWkt("MultiLineString", geometrys);
				else if (multiPoint.length > 0)
				{
					wkt = this.MultiGeomToWkt("MultiPoint", geometrys);
					type = "Point";
				}
				else if (polygon.length > 0)
					wkt = this.GeomToWkt("Polygon", geometrys);
				else if (line.length > 0)
					wkt = this.GeomToWkt("LineString", geometrys);
				else if (point.length > 0)
				{
					wkt = this.GeomToWkt("Point", geometrys);
					type = "Point";
				}
				else
					continue;
				
				if (type == "Point" && !this.pointRenderer)
				{
					var outline = new sg.symbols.SimpleLineSymbol(sg.symbols.SimpleLineSymbol.STYLE_NULL, new sg.Color(0, 0, 0, 0), 0);
					var symbol = new sg.symbols.SimpleMarkerSymbol(sg.symbols.SimpleLineSymbol.STYLE_CIRCLE, 4, outline, new sg.Color(0, 0, 0, 1));
					var sr = new sg.renderers.SimpleRenderer(symbol);
					this.renderer = sr;
				}
				else if (type == "Point" && this.pointRenderer)
					this.renderer = this.pointRenderer;
				else if (this.lineRenderer)
					this.renderer = this.lineRenderer;
				else
				{
					var symbol = new sg.symbols.SimpleLineSymbol(sg.symbols.SimpleMarkerSymbol.STYLE_SOLID, new sg.Color(0, 0, 0, 1), 1);
					var sr = new sg.renderers.SimpleRenderer(symbol);
					this.renderer = sr;
				}
				
				var result = sg.geometry.Geometry.fromWKT(wkt);
				var g = new sg.Graphic;
				g.geometry = result.geometry;
				g.id = fid;
				tile.targetgraphics.push(g);
				self.add(g);
			}
			if (self.mode == sg.layers.VectorTiledLayer.MODE_SNAPSHOT)
				self.snapshot_loaded = true;
			sg.GraphicsLayer.prototype.RebuildElement.call(self);
			self.trigger("update-end");
		},
		checkgid: function(gid)
		{
			var graphics = this.graphics;
			var length = this.graphics.length;
			for (var i = 0 ; i < length ; i++)
			{
				if (graphics[i].id == gid)
					return true;
			}
			return false;
		},
		MultiGeomToWkt: function(type, coordinates)
		{
			var wkt = "";
			if (type == "MultiPolygon")
				wkt += "MULTIPOLYGON(";
			else if (type == "MultiLineString")
				wkt += "MULTILINESTRING(";
			else if (type == "MultiPoint")
				wkt += "MULTIPOINT(";
			else
				return wkt;
			var length = coordinates.length;
			for (var i = 0 ; i < length ; i++)
			{
				wkt += "(";
				var geometry = coordinates[i].childNodes[0].nodeValue.split(gmlsplit);
				var glength = geometry.length;
				for (var j = 0 ; j < glength ; j++)
				{
					wkt += geometry[j];
					if (geometry[j + 1] != "" && j + 1 != glength)
					{
						if (j % 2 == 0)
							wkt += " ";
						else
							wkt += ",";
					}
					else
						break;
				}
				wkt += "),";
			}
			if (wkt[wkt.length - 1] == ",")
				wkt = wkt.substring(0, wkt.length - 1);
			wkt += ")";
			return wkt;
		},
		GeomToWkt: function(type, coordinates)
		{
			var wkt = "";
			if (type == "Polygon")
				wkt += "POLYGON(";
			else if (type == "LineString")
				wkt += "LINESTRING(";
			else if (type == "Point")
				wkt += "POINT(";
			else
				return wkt;
			
			var geometry = coordinates[0].childNodes[0].nodeValue.split(gmlsplit);
			var glength = geometry.length;
			
			for (var i = 0 ; i < glength ; i++)
			{
				wkt += geometry[i];
				if (geometry[i + 1] != "" && i + 1 != glength)
				{
					if (i % 2 == 0)
						wkt += " ";
					else
						wkt += ",";
				}
				else
					break;
			}
			wkt += ")";
			return wkt;
		},
		setRenderers: function(renderer)
		{
			if (renderer.symbol instanceof sg.symbols.SimpleLineSymbol)
				this.lineRenderer = renderer;
			else if (renderer.symbol instanceof sg.symbols.SimpleMarkerSymbol)
				this.pointRenderer = renderer;
		},
		mode: "MODE_SNAPSHOT",
		statics: {"SELECTION_ADD":"SELECTION_ADD", "SELECTION_NEW":"SELECTION_NEW", "SELECTION_SUBTRACT":"SELECTION_SUBTRACT", "MODE_SELECTION":"MODE_SELECTION", "MODE_ONDEMAND":"MODE_ONDEMAND", "MODE_SNAPSHOT":"MODE_SNAPSHOT"},
		events: ["update-start", "update-end", "selection-complete", "selection-clear", "edits-complete", "query-related-features-complete"],
		url: "",
		layerName: ""
	});
	sg.layers.VectorInfoTiles = sg.layers.TiledLayer.extend(
	{
		url: null,
		resourceInfo: null,
		layerInfo: null,
		initialize: function(url, options, targetlayer)
		{
			if (!sg.isString(url) || !targetlayer)
				return;
			sg.layers.TiledLayer.prototype.initialize.apply(this, arguments);
			this.name = "VectorTiledLayer";
			this.title = options.layerInfo.identifier;
			this.type = "VectorTiledLayer";
			this.targetlayer = targetlayer;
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
		resourceInfo: null,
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
						self.loadError = new Error("Failed to parse VectorTiledLayer capability");
					}
				},
				error: function(e)
				{
					self.loadError = new Error("Failed to load VectorTiledLayer capability");
				}
			};
			url = sg.settings.proxy + "?url=" + encodeURIComponent(url);
			sg.request.get(url, req);
		},
		parseCapabilities: function(xml)
		{
			var self = this;
			this.serviceInfo = {};
			this.serviceInfo.layers = [];
			var contentNode = xml.documentElement.getElementsByTagNameNS(wmts, "Contents")[0];
			var layers = contentNode.getElementsByTagNameNS(wmts, "Layer");
			
			sg.forEach(layers, function(layer)
			{
				if (layer.parentNode != contentNode)
					return;
				var lyr = {};
				var identifier = layer.getElementsByTagNameNS(ows, "Identifier")[0].childNodes[0].nodeValue;
				var tileMatrixSetLinks = layer.getElementsByTagNameNS(wmts, "TileMatrixSetLink");
				lyr.identifier = identifier;
				lyr.tileMatrixSetLinks = [];
				
				var tilelength = tileMatrixSetLinks.length;
				for (var i = 0 ; i < tilelength ; i++)
				{
					var tileMatrixSetLink = {};
					tileMatrixSetLink.tileMatrixSet = tileMatrixSetLinks[i].getElementsByTagNameNS(wmts, "TileMatrixSet")[0].firstChild.nodeValue;
					lyr.tileMatrixSetLinks.push(tileMatrixSetLink);
				}
				var templateNodes = layer.getElementsByTagNameNS(wmts, "ResourceURL ");
				
				if (templateNodes.length)
					lyr.resourceUrl = templateNodes[0].firstChild.nodeValue;
				
				self.serviceInfo.layers.push(lyr);
			});
			this.serviceInfo.tileMatrixSets = [];
			var tmss = contentNode.getElementsByTagNameNS(wmts, "TileMatrixSet");
			sg.forEach(tmss, function(tms)
			{
				if (tms.parentNode != contentNode) //until -> content
					return;
				
				var tileMatrixSet = {};
				tileMatrixSet.identifier = tms.getElementsByTagNameNS(ows, "Identifier")[0].childNodes[0].nodeValue;
				var sCRS = tms.getElementsByTagNameNS(ows, "SupportedCRS");
				if (sCRS[0].childNodes.length > 0)
					tileMatrixSet.supportedCRS = sCRS[0].childNodes[0].nodeValue;
				var tileMatrices = tms.getElementsByTagNameNS(wmts, "TileMatrix");
				tileMatrixSet.tileMatrices = [];
				sg.forEach(tileMatrices, function(tm)
				{
					if (tm.parentNode != tms)
						return;
					
					var tileMatrix = {};
					tileMatrix.identifier = tm.getElementsByTagNameNS(ows, "Identifier")[0].childNodes[0].nodeValue;
					
					var topLeftCorner = tm.getElementsByTagNameNS(wmts, "TopLeftCorner")[0].childNodes[0].nodeValue;
					var tl = topLeftCorner.split(" ");
					
					tileMatrix.topLeftCorner = new sg.geometry.Point(parseFloat(tl[0]), parseFloat(tl[1]));
					tileMatrix.tileWidth = parseInt(tm.getElementsByTagNameNS(wmts, "TileWidth")[0].childNodes[0].nodeValue);
					tileMatrix.tileHeight = parseInt(tm.getElementsByTagNameNS(wmts, "TileHeight")[0].childNodes[0].nodeValue);
					tileMatrix.matrixWidth = parseInt(tm.getElementsByTagNameNS(wmts, "MatrixWidth")[0].childNodes[0].nodeValue);
					tileMatrix.matrixHeight = parseInt(tm.getElementsByTagNameNS(wmts, "MatrixHeight")[0].childNodes[0].nodeValue);
					tileMatrix.scaleDenominator = parseFloat(tm.getElementsByTagNameNS(wmts, "ScaleDenominator")[0].childNodes[0].nodeValue);
					tileMatrixSet.tileMatrices.push(tileMatrix);
				});
				self.serviceInfo.tileMatrixSets.push(tileMatrixSet);
			});
			this.resourceInfo = {version:xml.documentElement.getAttribute("version")};
			this.serviceInfo.version = this.resourceInfo.version;
			var layer = null;
			var servicelength = this.serviceInfo.layers.length;
			for (var i = 0 ; i < servicelength ; i++)
			{
				if (this.layerInfo.identifier == this.serviceInfo.layers[i].identifier)
					layer = this.serviceInfo.layers[i];
			}
			if (layer)
			{
				for (var k = 0 ; k < this.serviceInfo.tileMatrixSets.length ; k++)
				{
					var tms = this.serviceInfo.tileMatrixSets[k];
					if (tms.identifier == this.layerInfo.tileMatrixSet)
					{
						var ti = {"dpi": 90.71428571428571};
						var lods = [];
						var tmslength = tms.tileMatrices.length;
						for (var l = 0 ; l < tmslength ; l++)
						{
							var tm = tms.tileMatrices[l];
							var lod =
							{
								"level" : tm.identifier,
								"scale" : tm.scaleDenominator,
								"resolution" : pixelDistance * tm.scaleDenominator,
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
		format: "text/xml",
		serviceMode: "KVP",
		getTileUrl: function(s, x, y)
		{
			if (!this.layerInfo)
				return null;
			
			if (!this.tileInfo)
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
				url += "&FORMAT=" + encodeURIComponent(this.format);
			}
			
			return url;
		}
	});
})();