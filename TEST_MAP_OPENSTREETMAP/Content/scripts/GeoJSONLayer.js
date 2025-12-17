(function()
{
	var IMPORT_FAILED = "Unable to import GeoJSON";
	var GEOMETRIES = ["Point", "MultiPoint", "LineString", "MultiLineString", "Polygon", "MultiPolygon", "GeometryCollection"];
	
	var crsTransform = function(x, y, sourceCRS, targetCRS)
	{
		if (!targetCRS || sourceCRS.wkid == targetCRS.wkid)
			return {x: x, y: y};
		
		var trans;
		if (sourceCRS.wkid == "3857" && targetCRS.wkid == "4326")
			return sg.geometry.webMercatorUtils.xyToLngLat(x, y);
		else if (sourceCRS.wkid == "4326" && targetCRS.wkid == "3857")
			return sg.geometry.webMercatorUtils.lngLatToXY(x, y);
	};
	var ptFromArr = function(arr, sourceCRS, targetCRS)
	{
		var xy = crsTransform(arr[0], arr[1], sourceCRS, targetCRS);
		return new sg.geometry.Point(xy.x, xy.y);
	};
	var geoToGeometry = function(obj, sourceCRS, targetCRS)
	{
		var geoms = [];
		switch (obj.type)
		{
			case "Point":
				geoms.push(ptFromArr(obj.coordinates, sourceCRS, targetCRS));
				break;
			case "MultiPoint":
				var pts = [];
				for (var p = 0 ; p < obj.coordinates.length ; p++)
					pts.push(ptFromArr(obj.coordinates[p], sourceCRS, targetCRS));
				var geo = new sg.geometry.MultiPoint;
				geo.parts = pts;
				geo.update();
				geoms.push(geo);
				break;
			case "LineString":
				var pts = [];
				for (var p = 0 ; p < obj.coordinates.length ; p++)
					pts.push(ptFromArr(obj.coordinates[p], sourceCRS, targetCRS));
				var geo = new sg.geometry.LineString;
				geo.path = pts;
				geo.update();
				geoms.push(geo);
				break;
			case "MultiLineString":
				var lines = [];
				for (var i = 0 ; i < obj.coordinates.length ; i++)
				{
					var pts = [];
					for (var p = 0 ; p < obj.coordinates[i].length ; p++)
						pts.push(ptFromArr(obj.coordinates[i][p], sourceCRS, targetCRS));
					var line = new sg.geometry.LineString;
					line.path = pts;
					line.update();
					lines.push(line);
				}
				var geo = new sg.geometry.MultiLineString;
				geo.parts = lines;
				geo.update();
				geoms.push(geo);
				break;
			case "Polygon":
				var rings = [];
				for (var i = 0 ; i < obj.coordinates.length ; i++)
				{
					var pts = [];
					var exterior = i == 0;
					if (exterior)
					{
						for (var p = 0 ; p < obj.coordinates[i].length ; p++)
							pts.push(ptFromArr(obj.coordinates[i][p], sourceCRS, targetCRS));
					}
					else
					{
						for (var p = obj.coordinates[i].length - 1 ; p >= 0 ; p--)
							pts.push(ptFromArr(obj.coordinates[i][p], sourceCRS, targetCRS));
					}
					var ring = new sg.geometry.LinearRing;
					ring.path = pts;
					ring.update();
					rings.push(ring);
					if (ring.path.length <= 0)
						debugger;
				}
				var geo = new sg.geometry.Polygon;
				geo.rings = rings;
				geo.update();
				geoms.push(geo);
				break;
			case "MultiPolygon":
				var polys = [];
				for (var k = 0 ; k < obj.coordinates.length ; k++)
				{
					var rings = [];
					for (var i = 0 ; i < obj.coordinates[k].length ; i++)
					{
						var pts = [];
						for (var p = 0 ; p < obj.coordinates[k][i].length ; p++)
							pts.push(ptFromArr(obj.coordinates[k][i][p], sourceCRS, targetCRS));
						var ring = new sg.geometry.LinearRing;
						ring.path = pts;
						ring.update();
						rings.push(ring);
					}
					var poly = new sg.geometry.Polygon;
					poly.rings = rings;
					poly.update();
					polys.push(poly);
				}
				var geo = new sg.geometry.MultiPolygon(polys);
				geo.parts = polys;
				geo.update();
				geoms.push(geo);
				break;
			case "GeometryCollection":
				for (var k = 0 ; k < obj.geometries.length ; k++)
				{
					var subGeom = geoToGeometry(obj.geometries[k], sourceCRS, targetCRS);
					geoms = geoms.concat(subGeom);
				}
				break;
			default:
				throw IMPORT_FAILED;
		}
		return geoms;
	};
	var geoToFeatureCollection = function(obj, opts, sourceCRS, targetCRS)
	{
		var arr = [];
		for (var i = 0 ; i < obj.features.length ; i++)
		{
			arr = arr.concat(geoToFeature(obj.features[i], opts, sourceCRS, targetCRS));
		}
		return arr;
	};
	var geoToFeature = function(obj, opts, sourceCRS, targetCRS)
	{
		var geom = geoToGeometry(obj.geometry, sourceCRS, targetCRS);
		var gs = [];
		for (var i = 0 ; i < geom.length ; i++)
		{
			var properties = obj.properties;
			var id = obj.id;
			if (opts && opts.idPropertyName && properties)
				id = properties[opts.idPropertyName];
			var graphic = new sg.Graphic(geom[i]);
			graphic.attributes = properties;
			graphic.id = id;
			gs.push(graphic);
		}
		return gs;
	};
	sg.layers.GeoJSONLayer = sg.layers.GroupLayer.extend(
	{
		parseJson: function(input)
		{
			var obj;
			if (typeof input == "string")
				obj = JSON.parse(input);
			else if (typeof input == "object")
				obj = input;
			if (!obj)
				throw IMPORT_FAILED;
			
			var sourceCRS = new sg.SpatialReference(4326);
			var targetCRS = this.outSR;
			var geoms;
			var gs = [];
			
			if (GEOMETRIES.indexOf(obj.type) >= 0)
			{
				var geom = geoToGeometry(obj, sourceCRS, targetCRS);
				for (var g = 0 ; g < geom.length ; g++)
				{
					graphic = new sg.Graphic(geom);
					gs.push(graphic);
				}
			}
			else if (obj.type == "Feature")
			{
				gs = geoToFeature(obj, null, sourceCRS, targetCRS);
			}
			else if (obj.type == "FeatureCollection")
			{
				gs = geoToFeatureCollection(obj, null, sourceCRS, targetCRS);
			}
			else
			{
				throw IMPORT_FAILED;
			}
			for (var i = 0 ; i < gs.length ; i++)
				this.addGraphic(gs[i]);
		},
		pointSymbol: new sg.symbols.SimpleMarkerSymbol(null, null, new sg.symbols.SimpleLineSymbol),
		lineSymbol: new sg.symbols.SimpleLineSymbol,
		polygonSymbol: new sg.symbols.SimpleFillSymbol,
		addGraphic: function(e)
		{
			if (e.geometry instanceof sg.geometry.Polygon || e.geometry instanceof sg.geometry.Extent || e.geometry instanceof sg.geometry.MultiPolygon)
				this.polygonLayer.add(e);
			else if (e.geometry instanceof sg.geometry.LineString || e.geometry instanceof sg.geometry.MultiLineString)
				this.lineLayer.add(e);
			else if (e.geometry instanceof sg.geometry.Point || e.geometry instanceof sg.geometry.MultiPoint)
				this.pointLayer.add(e);
		},
		pointLayer: null,
		lineLayer: null,
		polygonLayer: null,
		initialize: function(json, opts)
		{
			sg.layers.GraphicsLayer.prototype.initialize.apply(this, arguments);
			this.polygonLayer = new sg.layers.GraphicsLayer;
			this.lineLayer = new sg.layers.GraphicsLayer;
			this.pointLayer = new sg.layers.GraphicsLayer;
			var infoTemplate = new sg.InfoTemplate("${name}", "${*}");
			var simplePolygonRenderer = new sg.renderers.SimpleRenderer(this.polygonSymbol);
			var simpleLineRenderer = new sg.renderers.SimpleRenderer(this.lineSymbol);
			var simplePointRenderer = new sg.renderers.SimpleRenderer(this.pointSymbol);
			this.polygonLayer.setRenderer(simplePolygonRenderer);
			this.lineLayer.setRenderer(simpleLineRenderer);
			this.pointLayer.setRenderer(simplePointRenderer);
			this.polygonLayer.setInfoTemplate(infoTemplate);
			this.lineLayer.setInfoTemplate(infoTemplate);
			this.pointLayer.setInfoTemplate(infoTemplate);
			this.addLayer(this.polygonLayer);
			this.addLayer(this.lineLayer);
			this.addLayer(this.pointLayer);
			this.outSR = opts.outSR;
			this.url = json;
			var that = this;
			
			sg.request.get(this.url, 
			{
				complete: function(e)
				{
					that.parseJson.call(that, e.responseText);
				},
				error: function()
				{
					if (!sg.settings.proxy)
						return;
					var proxyurl = sg.settings.proxy + "?url=" + encodeURIComponent(that.url);
					sg.request.get(proxyurl,
					{
						complete: function(e)
						{
							that.parseJson.call(that, e.responseText);
						}
					});
				}
			});
		}
	});
})();