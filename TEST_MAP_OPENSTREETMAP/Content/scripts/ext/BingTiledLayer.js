//sg.import(["ext/TiledLayer"]);
sg.layers.BingTiledLayer = (function () {
    var btl = sg.layers.TiledLayer.extend({
        mapType: "TYPE_ROAD",
        subDomains: null,
        culture: "zh-Hant",
        mercatorExtent: new sg.geometry.Extent(-6378137.0 * Math.PI, -6378137.0 * Math.PI, 6378137.0 * Math.PI, 6378137.0 * Math.PI),
        mercatorOrigin: new sg.geometry.Point(-6378137.0 * Math.PI, 6378137.0 * Math.PI),
        initialize: function (options) {
            sg.layers.TiledLayer.prototype.initialize.call(this, arguments);
            this.extent = this.mercatorExtent;
            this.origin = this.mercatorOrigin;
            this.title = "BingMaplayer";
            this.name = "BingMaplayer";
            this.subDomains = [];
            var dRes = (6378137.0 * Math.PI) / 128;
            var tres = dRes;
            for (var l = 0; l < 23; l++) {
                tres /= 2;
                this.resolutions.push(tres);
            }


            if (options && options.key) {
                this.key = options.key;
                this.getMetadata();
            }
        },

        getImageryMetadataUrl: function (jsonp) {

            if (!this.mapType || !this.key)
                return null;

            switch (this.mapType) {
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

        getMetadata: function (key, callback) {
            var that = this;
            var rnd = Math.round(Math.random() * 65535);
            //var head = document.head;
            var head;
            var heads = document.getElementsByTagName("head");


            head = heads[0];

            if (!head)
                return;

            var jsonp = "jsonp" + rnd;
            sg[jsonp] = function (data) {
                if (data.statusDescription != "OK")
                    return;
                that.mImageUrl = data.resourceSets[0].resources[0].imageUrl;
                that.subDomains = data.resourceSets[0].resources[0].imageUrlSubdomains;
                that.RebuildElement();
                that.UpdateElement();
            }
            var script = document.createElement("script");

            script.onload = function () {
                script.parentNode.removeChild(script);
                sg[jsonp] = null;
            }

            script.src = this.getImageryMetadataUrl("sg." + jsonp);
            head.appendChild(script);

        },
        getTileUrl: function (s, x, y) {

            var quadKey = this.tileXYToQuadKey(x, y, s);
            var subdomain = this.subDomains[0];

            if (quadKey == null || subdomain == null)
                return "";
            var subdomainIdx = 0;
            var url = this.mImageUrl
				.replace("{subdomain}", this.subDomains[subdomainIdx])
				.replace("{quadkey}", quadKey)
				.replace("{culture}", this.culture);

            return url;
        },
        tileXYToQuadKey: function (tileX, tileY, levelOfDetail) {
            var quadKey = "";
            for (var i = levelOfDetail; i > 0; i--) {
                var digit = 0;
                var mask = 1 << (i - 1);
                if ((tileX & mask) != 0) {
                    digit++;
                }
                if ((tileY & mask) != 0) {
                    digit++;
                    digit++;
                }
                quadKey += digit.toString();
            }
            return quadKey;
        },
        statics: {
            "TYPE_ROAD": "TYPE_ROAD",
            "TYPE_AERIAL": "TYPE_AERIAL",
            "TYPE_AERAIL_WITH_LABEL": "TYPE_AERAIL_WITH_LABEL"
        }
    })
    return btl;
})();