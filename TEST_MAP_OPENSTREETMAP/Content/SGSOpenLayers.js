OpenLayers.Layer.XYZ.SuperGISServer = OpenLayers.Class(OpenLayers.Layer.XYZ,
	{
		initialize: function (name, url, options) {
			var newArguments = [name, url, options];
			OpenLayers.Layer.XYZ.prototype.initialize.apply(this, newArguments);
		},

		getURL: function (bounds) {
			var res = this.map.getResolution();
			var x = Math.round((bounds.left - this.tileOrigin.lon) / (res * this.tileSize.w));
			var y = Math.round((this.tileOrigin.lat - bounds.top) / (res * this.tileSize.h));
			var z = this.map.getZoom();

			var url = this.url;
			var s = '' + x + y + z;
			if (url instanceof Array) {
				url = this.selectUrl(s, url);
			}
			var sUrl = OpenLayers.String.format(url, { 'x': x, 'y': - y - 1, 'z': this.map.getNumZoomLevels() - z - 1 });
			return sUrl;
		},
		calculateGridLayout: function (bounds, origin, resolution) {
			var tilelon = resolution * this.tileSize.w;
			var tilelat = resolution * this.tileSize.h;

			var offsetlon = bounds.left - origin.lon;
			var tilecol = Math.floor(offsetlon / tilelon) - this.buffer;
			var tilecolremain = offsetlon / tilelon - tilecol;
			var tileoffsetx = -tilecolremain * this.tileSize.w;
			var tileoffsetlon = origin.lon + tilecol * tilelon;

			var offsetlat = origin.lat - bounds.top + tilelat;
			var tilerow = Math.floor(offsetlat / tilelat) - this.buffer;
			var tilerowremain = tilerow - offsetlat / tilelat;
			var tileoffsety = tilerowremain * this.tileSize.h;
			var tileoffsetlat = origin.lat - tilelat * tilerow;

			var rowSign = this.rowSign ? this.rowSign : 1;
			return {
				tilelon: tilelon, tilelat: tilelat,
				tileoffsetlon: tileoffsetlon, tileoffsetlat: tileoffsetlat,
				tileoffsetx: tileoffsetx, tileoffsety: tileoffsety,
				startcol: rowSign * tilerow, startrow: rowSign * tilerow
			};
		},

		CLASS_NAME: "OpenLayers.Layer.XYZ.SuperGISServer"
	});
