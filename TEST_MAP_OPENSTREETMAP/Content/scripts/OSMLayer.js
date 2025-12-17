sg.layers.OSMLayer = function()
{
	var osm = sg.layers.TiledLayer.extend(
	{
		copyright: "&copy;<a href='http://www.openstreetmap.org/'>OpenStreetMap</a> contributors, <a href='http://creativecommons.org/licenses/by-sa/2.0/'>CC BY-SA</a>",
		url: "http://tile.openstreetmap.org/{z}/{x}/{y}.png",
		mercatorExtent: new sg.geometry.Extent(-6378137 * Math.PI, -6378137 * Math.PI, 6378137 * Math.PI, 6378137 * Math.PI),
		mercatorOrigin: new sg.geometry.Point(-6378137 * Math.PI, 6378137 * Math.PI),
		baseScaleX: 0,
		baseScaleY: 0,
		scales: null,
		initialize: function(options)
		{
			sg.layers.TiledLayer.prototype.initialize.apply(this, arguments);
			this.title = "OpenStreetMapLayer";
			this.name = "OpenStreetMapLayer";
			this.spatialReference = new sg.SpatialReference({wkid:3857});
			this.extent = this.mercatorExtent;
			this.tileInfo = new sg.layers.TileInfo(
			{
				"dpi": 96,
				"format": "image/png",
				"compressionQuality": 0,
				"spatialReference": new sg.SpatialReference({"wkid": 3857}),
				"height": 256,
				"width": 256,
				"origin": {"x": this.mercatorOrigin.x, "y": this.mercatorOrigin.y}
			});
			var dRes = 6378137 * Math.PI / 128;
			var tres = dRes;
			var lods = [];
			for (var l = 0 ; l < 19 ; l++)
			{
				tres /= 2;
				lods.push({"level": "Bing:" + l, "scale": 1 / tres, "resolution": tres});
			}
			this.tileInfo.lods = lods;
		},
		getBaseScaleX: function()
		{
			return this.tileInfo.lods[0].resolution;
		},
		getBaseScaleY: function()
		{
			return -this.tileInfo.lods[0].resolution;
		},
		getScales: function()
		{
			return this.scales;
		},
		Initialize: function(arguments)
		{
			sg.layers.TiledLayer.prototype.Initialize.call(this, arguments);
			var copyrightNode = document.createElement("div");
			copyrightNode.innerHTML = this.copyright;
			copyrightNode.style.position = "absolute";
			copyrightNode.style.zIndex = "2";
			copyrightNode.style.bottom = "0px";
			copyrightNode.style.right = "12px";
			copyrightNode.style.fontSize = "12px";
			copyrightNode.style.backgroundColor = "rgba(255,255,255,0.7)";
			this.map.getHPackage().appendChild(copyrightNode);
		},
		getTileUrl: function(s, x, y)
		{
			return this.url.replace("{z}", s + 1).replace("{x}", x).replace("{y}", y);
		},
		toJson: function()
		{
			return{type: "sg.layers.OSMLayer", url: this.url};
		}
	});
	osm.fromJson = function(json)
	{
		var osm = new sg.layers.OSMLayer;
		if (json.url)
			osm.url = json.url;
		return osm;
	};
	return osm;
}();