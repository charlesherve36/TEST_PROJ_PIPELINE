sg.layers.BingTiledLayer = function()
{
	var btl = sg.layers.TiledLayer.extend(
	{
		mapType: "TYPE_ROAD",
		subDomains: null,
		culture: "zh-Hant",
		mercatorExtent: new sg.geometry.Extent(-6378137 * Math.PI, -6378137 * Math.PI, 6378137 * Math.PI, 6378137 * Math.PI),
		mercatorOrigin: new sg.geometry.Point(-6378137 * Math.PI, 6378137 * Math.PI),
		baseScaleX: 0,
		baseScaleY: 0,
		scales: null,
		initialize: function(options)
		{
			sg.layers.TiledLayer.prototype.initialize.apply(this, arguments);
			this.extent = this.mercatorExtent;
			this.title = "BingMapLayer";
			this.name = "BingMapLayer";
			this.spatialReference = new sg.SpatialReference({wkid:3857});
			this.subDomains = [];
			this.tileInfo = new sg.layers.TileInfo(
			{
				"dpi": 96,
				"format": "image/png",
				"compressionQuality": 0,
				"spatialReference": new sg.SpatialReference({"wkid":3857}),
				"width": 256,
				"height": 256,
				"origin":{"x": this.mercatorOrigin.x, "y": this.mercatorOrigin.y}
			});
			var dRes = 6378137 * Math.PI / 128;
			var tres = dRes;
			var lods = [];
			for (var l = 0 ; l < 23 ; l++)
			{
				tres /= 2;
				lods.push({"level": "Bing:" + l, "resolution": tres});
			}
			this.tileInfo.lods = lods;
			if (options && sg.isString(options.key))
			{
				this.key = options.key;
				this.getMetadata();
			}
		},
		getBaseScaleX: function()
		{
			return this.tileInfo.lods[0].resolution;
		},
		getBaseScaleY: function()
		{
			return this.tileInfo.lods[0].resolution;
		},
		getScales: function()
		{
			return this.scales;
		},
		getImageryMetadataUrl: function(jsonp)
		{
			if (!this.mapType || !this.key)
				return null;
			
			switch(this.mapType)
			{
				case "TYPE_ROAD":
					return "http://dev.virtualearth.net/REST/v1/Imagery/Metadata/Road?jsonp=" + jsonp + "&output=json&key=" + this.key;
				case "TYPE_AERIAL_WITH_LABEL":
					return "http://dev.virtualearth.net/REST/v1/Imagery/Metadata/AerialWithLabels?jsonp=" + jsonp + "&output=json&key=" + this.key;
				case "TYPE_AERIAL":
					return "http://dev.virtualearth.net/REST/v1/Imagery/Metadata/Aerial?jsonp=" + jsonp + "&output=json&key=" + this.key;
				default:
					return null;
			}
		},
		getMetadata: function(key, callback)
		{
			var that = this;
			var rnd = Math.round(Math.random() * 65535);
			var head;
			var heads = document.getElementsByTagName("head");
			head = heads[0];
			if (!head)
				return;
			
			var jsonp = "jsonp" + rnd;
			sg[jsonp] = function(data) 
			{
				if (data.statusDescription !== "OK")
					return;
				that.mImageUrl = data.resourceSets[0].resources[0].imageUrl;
				that.subDomains = data.resourceSets[0].resources[0].imageUrlSubdomains;
				that.RebuildElement();
				that.UpdateElement();
			};
			var script = document.createElement("script");
			script.onload = function()
			{
				script.parentNode.removeChild(script);
				sg[jsonp] = null;
			};
			script.src = this.getImageryMetadataUrl("sg." + jsonp);
			head.appendChild(script);
		},
		getTileUrl: function(s, x, y)
		{
			var quadKey = this.tileXYToQuadKey(x, y, s + 1);
			var subdomain = this.subDomains[0];
			if (quadKey == null || subdomain == null)
				return "";
			var subdomainIdx = 0;
			var url = this.mImageUrl.replace("{subdomain}", this.subDomains[subdomainIdx]).replace("{quadkey}", quadKey).replace("{culture}", this.culture);
			return url;
		},
		tileXYToQuadKey: function(tileX, tileY, levelOfDetail)
		{
			var quadKey = "";
			for (var i = levelOfDetail ; i > 0 ; i--)
			{
				var digit = 0;
				var mask = 1 << i - 1;
				if ((tileX & mask) != 0)
					digit++;
				if ((tileY & mask) != 0)
					digit += 2;
				quadKey += digit.toString();
			}
			return quadKey;
		},
		toJson: function()
		{
			var json = {name: this.name, mapType: this.mapType, culture: this.culture, key: this.key, type: "sg.layers.BingTiledLayer"};
			return json;
		},
		statics:
		{
			fromJson: function(json)
			{
				var layer = new sg.layers.BingTiledLayer({key: json.key});
				layer.mapType = json.mapType;
				layer.culture = json.culture;
				return layer;
			}
		},
		"TYPE_ROAD": "TYPE_ROAD",
		"TYPE_AERIAL": "TYPE_AERIAL",
		"TYPE_AERAIL_WITH_LABEL": "TYPE_AERAIL_WITH_LABEL"
	});
	return btl;
}();