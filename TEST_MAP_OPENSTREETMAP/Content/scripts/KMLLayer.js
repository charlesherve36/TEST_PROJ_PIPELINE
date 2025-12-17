sg.layers.KMLLayer = function()
{
	var mUtil = sg.geometry.webMercatorUtils;
	var defaultIcon = "http://maps.google.com/mapfiles/kml/pushpin/ylw-pushpin.png";
	var defaultProxy = "KmlProxy.ashx";
	var defaultBalloon = "${description}";
	
	var leftAppend = function(o1, o2)
	{
		var o = {};
		if (o1)
		{
			for (var p in o1)
				o[p] = o1[p];
		}
		if (o2)
		{
			for (var p in o2)
			{
				if (o1 && p in o1)
					continue;
				o[p] = o2[p];
			}
		}
		return o;
	};
	var kmllyr = sg.layers.GroupLayer.extend(
	{
		url: null,
		graphicsLayer: null,
		refreshInterval: null,
		proxy: defaultProxy,
		initialize: function(id, url, options)
		{
			sg.layers.GroupLayer.prototype.initialize.call(this);
			this.name = "KML_Layer";
			this.title = "KML Layer";
			
			if (!url)
				throw "Kml url must be provided";
			this.url = url;
			
			if (options)
			{
				if (options.outSR instanceof sg.SpatialReference)
					this.outSR = options.outSR;
				if (typeof options.refreshInterval == "number")
					this.refreshInterval = options.refreshInterval;
				this.setOpacity(options.opacity);
				this.putVisible(options.visible);
			}
		},
		parseData_: function(url)
		{
			var fullUrl = this.proxy + "?url=" + encodeURIComponent(url);
			var that = this;
			sg.request.getJSON(fullUrl, function(data)
			{
				that.onSuccess_.call(that, data);
			}, null, this.onFailed_);
		},
		parseGeometry: function(o)
		{
			switch(o.type)
			{
				case "Point":
					return [new sg.geometry.Point(o.geometry[0], o.geometry[1])];
					break;
				case "LineString":
					var linestring = new sg.geometry.LineString;
					var glength = o.geometry.length;
					for (var p = 0 ; p < glength ; p++)
						linestring.path.push(new sg.geometry.Point(o.geometry[p][0], o.geometry[p][1]));
					linestring.update();
					return [linestring];
					break;
				case "Polygon":
					var polygon = new sg.geometry.Polygon;
					if (o.geometry.outerBoundaryIs && o.geometry.outerBoundaryIs.length > 0)
					{
						var linearring = new sg.geometry.LinearRing;
						var glength = o.geometry.outerBoundaryIs.length;
						for (var p = 0 ; p < glength ; p++)
							linearring.path.push(new sg.geometry.Point(o.geometry.outerBoundaryIs[p][0], o.geometry.outerBoundaryIs[p][1]));
						linearring.update();
						polygon.rings.push(linearring);
						if (o.geometry.innerBoundaryIs && o.geometry.innerBoundaryIs.length > 0)
						{
							var linearring = new sg.geometry.LinearRing;
							var glength = o.geometry.innerBoundaryIs.length;
							for (var p = 0 ; p < glength ; p++)
								linearring.path.push(new sg.geometry.Point(o.geometry.innerBoundaryIs[p][0], o.geometry.innerBoundaryIs[p][1]));
							linearring.update();
							polygon.rings.push(linearring);
						}
						polygon.update();
						return [polygon];
					}
					break;
				case "MultiGeometry":
					var geoms = [];
					if (!o.geometries)
						return;
					var glength = o.geometries.length;
					for (var i = 0 ; i < glength ; i++)
					{
						var subs = this.parseGeometry(o.geometries[i]);
						if (!subs)
							continue;
						var slength = subs.length;
						for (var j = 0 ; j < slength ; j++)
							geoms.push(subs[j]);
					}
					return geoms;
					break;
			}
		},
		createColor: function(style)
		{
			var colorStr = style.color;
			var colorMode = style.colorMode;
			var a = 1, b = 255, g = 255, r = 255;
			if (colorStr)
			{
				a = parseInt(colorStr.substring(0, 2), 16) / 255;
				b = parseInt(colorStr.substring(2, 4), 16);
				g = parseInt(colorStr.substring(4, 6), 16);
				r = parseInt(colorStr.substring(6, 8), 16);
			}
			if (colorMode == "random")
			{
				b = b * Math.random();
				g = g * Math.random();
				r = r * Math.random();
			}
			return new sg.Color(r, g, b, a);
		},
		createSymbol: function(o, tStyle)
		{
			var symbol;
			switch (o.type)
			{
				case "point":
					symbol = new sg.symbols.PictureMarkerSymbol(defaultIcon, 32, 32);
					if (tStyle && tStyle.IconStyle)
					{
						if (tStyle.IconStyle.Icon)
						{
							if (tStyle.IconStyle.Icon.href.indexOf("http") < 0)
								symbol.setUrl(this.proxy + "?type=res&path=" + encodeURIComponent(this.req_id + "/" + tStyle.IconStyle.Icon.href));
							else
								symbol.setUrl(tStyle.IconStyle.Icon.href);
						}
						var color = this.createColor(tStyle.IconStyle);
						if (color)
							symbol.setColor(color);
						if (typeof tStyle.IconStyle.scale == "number")
						{
							symbol.setWidth(32 * tStyle.IconStyle.scale);
							symbol.setHeight(32 * tStyle.IconStyle.scale);
						}
						symbol.setOffset(0, -(symbol.height / 2));
					}
					break;
				case "linestring":
					symbol = new sg.symbols.SimpleLineSymbol;
					if (tStyle && tStyle.LineStyle)
					{
						var color = this.createColor(tStyle.LineStyle);
						if (color)
							symbol.setColor(color);
						if (tStyle.LineStyle.width)
							symbol.setWidth(tStyle.LineStyle.width);
					}
					break;
				case "polygon":
					symbol = new sg.symbols.SimpleFillSymbol;
					if (tStyle && tStyle.PolyStyle)
					{
						var color = this.createColor(tStyle.PolyStyle);
						if (color)
						{
							if (tStyle.PolyStyle.fill === false)
								color.a = 0;
							symbol.setColor(color);
						}
						if (tStyle.PolyStyle.outline == false)
							symbol.outline.setStyle(sg.symbols.SimpleFillSymbol.STYLE_NULL);
					}
					if (tStyle && tStyle.LineStyle)
					{
						var color = this.createColor(tStyle.LineStyle);
						if (color)
							symbol.outline.setColor(color);
						if (typeof tStyle.LineStyle.width == "number")
							symbol.outline.setWidth(tStyle.LineStyle.width);
					}
					break;
				default:
					break;
			}
			return symbol;
		},
		matchStyleMapStyle: function(styleMap)
		{
			var tStyle;
			var pairs = styleMap.pairs;
			if (pairs && pairs.length)
			{
				for (var p = 0 ; p < pairs.length ; p++)
				{
					if (pairs[p].key == "normal")
					{
						if (pairs[p].styleUrl)
							tStyle = this.findSharedStyle(pairs[p].styleUrl);
						else if (pairs[p].style)
						{
							tStyle = pairs[p].style;
							break;
						}
					}
				}
			}
			return tStyle;
		},
		findSharedStyle: function(url)
		{
			var tStyle;
			var styleUrl = url;
			if (styleUrl && this.docs.length > 0)
			{
				var doc = this.docs[this.docs.length - 1];
				var styles = doc.styles;
				if (styles)
				{
					var slength = styles.length;
					for (var i = 0 ; i < slength ; i++)
					{
						if (styleUrl.replace("#", "") == styles[i].id)
						{
							tStyle = styles[i];
							break;
						}
					}
				}
				var styleMaps = doc.styleMaps;
				if (styleMaps)
				{
					var slength = styleMaps.length;
					for (var i = 0 ; i < slength ; i++)
					{
						var styleMap = styleMaps[i];
						if (styleUrl.replace("#", "") == styleMap.id)
							tStyle = this.matchStyleMapStyle(styleMap);
					}
				}
			}
			return tStyle;
		},
		parsePlacemark: function(o)
		{
			if (!this.graphicsLayer)
			{
				this.graphicsLayer = new sg.layers.GraphicsLayer;
				this.graphicsLayer.name = "KML_Graphics_Layer";
				this.graphicsLayer.title = "KML Graphics Layer";
				this.graphicsLayer.setInfoTemplate(new sg.InfoTemplate("${name}", defaultBalloon));
				this.addLayer(this.graphicsLayer);
			}
			var rawGeoms;
			var geoms = this.parseGeometry(o);
			if (!geoms)
				return;
			if (this.outSR && this.outSR.isWebMercator())
			{
				var trans = [];
				var glength = geoms.length;
				for (var g = 0 ; g < glength ; g++)
					trans.push(mUtil.geographicToWebMercator(geoms[g]));
				rawGeoms = geoms;
				geoms = trans;
			}
			var localStyle, sharedStyle;
			if (o.styles && o.styles[0])
			{
				if (o.styles && o.styles[0])
					localStyle = o.styles[0];
				else if (o.styleMaps && o.styleMaps[0])
					localStyle = this.matchStyleMapStyle(o.styleMaps[0]);
			}
			var sharedStyle = this.findSharedStyle(o.styleUrl);
			var is = leftAppend(localStyle ? localStyle.IconStyle : null, sharedStyle ? sharedStyle.IconStyle : null);
			var ls = leftAppend(localStyle ? localStyle.LineStyle : null, sharedStyle ? sharedStyle.LineStyle : null);
			var ps = leftAppend(localStyle ? localStyle.PolyStyle : null, sharedStyle ? sharedStyle.PolyStyle : null);
			var bs = leftAppend(localStyle ? localStyle.BalloonStyle : null, sharedStyle ? sharedStyle.BalloonStyle : null);
			var tStyle = {IconStyle: is, LineStyle: ls, PolyStyle: ps, BalloonStyle: bs};
			var temp;
			if (tStyle && tStyle.BalloonStyle)
			{
				var title = "${name}";
				var content = defaultBalloon;
				if (tStyle.BalloonStyle.text)
				{
					content = tStyle.BalloonStyle.text.replace("$[name]", "${name}").replace("$[description]", "${description}").replace("$[address]", "${address}").replace("$[id]", "${id}").replace("$[Snippet]", "${Snippet}");
				}
				temp = new sg.InfoTemplate(title, content);
			}
			var glength = geoms.length;
			for (var i = 0 ; i < glength ; i++)
			{
				var geom = geoms[i];
				var symbol = this.createSymbol(geom, tStyle);
				if (geom && symbol)
				{
					var graphic = new sg.Graphic(geom, symbol);
					o.graphic = graphic;
					if ("name" in o)
						graphic.attributes["name"] = o.name;
					if ("description" in o)
						graphic.attributes["description"] = o.description;
					if (temp)
						graphic.setInfoTemplate(temp);
					graphic.raw_geometry = rawGeoms[i];
					if (geom instanceof sg.geometry.Point)
					{
						if (!this.points)
							this.points = [];
						this.points.push(graphic);
					}
					else if (geom instanceof sg.geometry.LineString)
					{
						if (!this.lines)
							this.lines = [];
						this.lines.push(graphic);
					}
					else if (geom instanceof sg.geometry.Polygon)
					{
						if (!this.polygons)
							this.polygons = [];
						this.polygons.push(graphic);
					}
				}
			}
		},
		parseGroundOverlay: function(o)
		{
			var box = o.latLonBox;
			var lt = new sg.geometry.Point(box.west, box.north);
			var rt = new sg.geometry.Point(box.east, box.north);
			var rb = new sg.geometry.Point(box.east, box.south);
			var lb = new sg.geometry.Point(box.west, box.south);
			
			if (this.outSR && this.outSR.isWebMercator())
			{
				raw = new sg.geometry.Extent(lt.x, rb.y, rb.x, lt.y);
				lt = mUtil.geographicToWebMercator(lt);
				rt = mUtil.geographicToWebMercator(rt);
				rb = mUtil.geographicToWebMercator(rb);
				lb = mUtil.geographicToWebMercator(lb);
			}
			var newExtent = new sg.geometry.Extent(lt.x, rb.y, rb.x, lt.y);
			var mImgLyr = new sg.layers.MapImageLayer;
			var href;
			if (o.Icon.href.indexOf("http") < 0)
				href = this.proxy + "?type=res&path=" + encodeURIComponent(this.req_id + "/" + o.Icon.href);
			else
				href = o.Icon.href;
			var mImg = new sg.layers.MapImage({href: href, extent: newExtent});
			mImgLyr.addImage(mImg);
			mImgLyr.name = "KML_Groundoverlay";
			mImgLyr.title = "KML Groundoverlay";
			
			if (!this.groundOverlays)
				this.groundOverlays = [];
			this.addLayer(mImgLyr);
			this.groundOverlays.push(mImgLyr);
		},
		parseContainer: function(o)
		{
			if (o.placemarks)
			{
				var plength = o.placemarks.length;
				for (var p = 0 ; p < plength ; p++)
					this.parsePlacemark(o.placemarks[p]);
			}
			if (o.documents)
			{
				var dlength = o.documents.length;
				for (var p = 0 ; p < dlength ; p++)
					this.parseDocument(o.documents[p]);
			}
			if (o.folders)
			{
				var flength = o.folders.length;
				for (var p = 0 ; p < flength ; p++)
					this.parseFolder(o.folders[p]);
			}
			if (o.groundOverlays)
			{
				var glength = o.groundOverlays.length;
				for (var p = 0 ; p < glength ; p++)
					this.parseGroundOverlay(o.groundOverlays[p]);
			}
			if (o.networkLinks)
			{
				var nlength = o.networkLinks.length;
				for (var p = 0 ; p < nlength ; p++)
					this.parseNetworkLink(o.networkLinks[p]);
			}
		},
		parseDocument: function(o, pr)
		{
			if (!this.docs)
				this.docs = [];
			this.docs.push(o);
			this.parseContainer(o, pr);
			this.docs.pop();
		},
		parseFolder: function(o, pr)
		{
			this.parseContainer(o, pr);
		},
		parseNetworkLink: function(o)
		{
			var href = o.Link.href;
			if (!this.networkLinks)
				this.networkLinks = [];
			
			var linkLayer = new sg.layers.KMLLayer(null, href, {outSR: this.outSR});
			linkLayer.name = "KML_NetworkLink";
			linkLayer.title = "KML NetworkLink";
			linkLayer.proxy = this.proxy;
			o.kmlLayer = linkLayer;
			this.networkLinks.push({name: o.name, url: href, layer: linkLayer});
			this.addLayer(linkLayer);
		},
		onSuccess_: function(data)
		{
			this.req_id = data.req_id;
			if (data.Document)
			{
				this.document = data.Document;
				this.parseDocument(data.Document);
			}
			else if (data.Folder)
			{
				this.folder = data.Folder;
				this.parseFolder(data.Folder);
			}
			else if (data.Placemark)
			{
				this.placemark = data.Placemark;
				this.parsePlacemark(data.Placemark);
			}
			else if (data.NetworkLink)
			{
				this.networkLink = data.NetworkLink;
				this.parseNetworkLink(data.NetworkLink);
			}
			else if (data.GroundOverlay)
			{
				this.groundOverlay = data.GroundOverlay;
				this.parseGroundOverlay(data.GroundOverlay);
			}
			
			if (this.groundOverlays)
			{
				var glength = this.groundOverlays.length;
				for (var i = 0 ; i < glength ; i++)
					this.addLayer(this.groundOverlays[i]); 
			}
			if (this.polygons)
			{
				var plength = this.polygons.length;
				for (var i = 0 ; i < plength ; i++)
					this.graphicsLayer.add(this.polygons[i]);
			}
			if (this.lines)
			{
				var llength = this.lines.length;
				for (var i = 0 ; i < llength ; i++)
					this.graphicsLayer.add(this.lines[i]);
			}
			if (this.points)
			{
				var plength = this.points.length;
				for (var i = 0 ; i < plength ; i++)
					this.graphicsLayer.add(this.points[i]);
			}
			var that = this;
			this.end = new Date;
			if (this.refreshInterval)
			{
				var diff = this.end - this.start;
				var interMill = this.refreshInterval * 6E4;
				if (diff >= interMill)
					refresh();
				else
				{
					that.timerId = setTimeout(function()
					{
						that.refresh();
					}, interMill - diff);
				}
			}
			this.trigger("load");
		},
		onFailed_: function(err)
		{
			console.log(err);
		},
		setRefreshInterval: function(p)
		{
			var that = this;
			if (this.timerId)
			{
				clearTimeout(this.timerId);
				this.timerId = null;
			}
			if (typeof this.refreshInterval == "number" && this.refreshInterval >= 0)
				this.refreshInterval = p;
		},
		refresh: function()
		{
			this.start = new Date;
			if (this.graphicsLayer)
				this.graphicsLayer.clear();
			this.points = null;
			this.polygons = null;
			this.lines = null;
			this.groundOverlays = null;
			this.parseData_(this.url);
		},
		Initialize: function(mapbase)
		{
			var that = this;
			this.map = mapbase;
			this.refresh();
		},
		RemoveSelf: function()
		{
			clearTimeout(this.timerId);
			sg.layers.GroupLayer.prototype.RemoveSelf.call(this);
		}
	});
	return kmllyr;
}();