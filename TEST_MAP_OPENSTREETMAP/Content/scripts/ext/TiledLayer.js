//sg.import(["ext/Layer"]);
sg.layers.TiledLayer = (function () {
    var Tile = function (url, lefttop, rightbottom, level) {
        this.url = url;
        this.leftTop = lefttop;
        this.rightBottom = rightbottom;
        this.level = level;


        this.node = document.createElement("img");
        this.node.style.position = "absolute"
        this.node.src = this.url;
    };
    var tl = sg.layers.Layer.extend({

        tileWidth: 256,
        tileHeight: 256,
        resolutions: null,
        origin: null,
        tiles: null,
        node: null,
        initialize: function () {

            sg.layers.Layer.prototype.initialize.call(this, arguments);

            this.resolutions = [];
            this.tiles = [];
            this.node = document.createElement("div");
            this.node.setAttribute("class", "sgContainer");
        },

        findScale: function (resolution) {
            if (this.resolutions.length <= 0)
                return -1;
            var sidx = 0;
            var f = Math.abs(Math.log((this.resolutions[0] / resolution)));
            for (var i = 1; i < this.resolutions.length; i++) {
                var tf = Math.abs(Math.log((this.resolutions[i] / resolution)));
                if (tf < f) {
                    sidx = i;
                    f = tf;
                }
            }
            return sidx;
        },

        getTileUrl: function (s, x, y) {
            return null;
        },



        putVisible: function (newValue) {
            sg.layers.Layer.prototype.putVisible.call(this, newValue);
            this.RebuildElement();
            this.UpdateElement();
        },
        addTile: function (Resolution, nIndexX, nIndexY, level) {
            if (!this.visible)
                return;

            var surl = this.getTileUrl(level + 1, nIndexX, nIndexY);
            if (!surl)
                return;
            for (var t = 0; t < this.tiles.length; t++) {
                if (this.tiles[t].url == surl) {
                    return;
                }
            }

            var dLeft = this.origin.x + nIndexX * Resolution * this.tileWidth;
            var dRight = this.origin.x + (nIndexX + 1) * Resolution * this.tileWidth;
            var dBottom = this.origin.y - nIndexY * Resolution * this.tileHeight;
            var dTop = this.origin.y - (nIndexY + 1) * Resolution * this.tileHeight;
            var tile = new Tile(surl, new sg.geometry.Point(dLeft, dTop), new sg.geometry.Point(dRight, dBottom), level + 1);
            this.getNode().appendChild(tile.node);
            this.tiles.push(tile);
        },


        UpdateElement: function () {
            for (var t = 0; t < this.tiles.length; t++) {

                var tile = this.tiles[t];
                var ul = tile.leftTop;
                var rb = tile.rightBottom;
                var cltpt = this.map.FromMapPoint(tile.leftTop.x, tile.leftTop.y);
                var cltpt2 = this.map.FromMapPoint(tile.rightBottom.x, tile.rightBottom.y);
                var dw2 = (cltpt2.X - cltpt.X);
                var dh2 = (cltpt2.Y - cltpt.Y);
                if (dw2 < 0)
                    cltpt.X -= dw2 = -dw2;
                if (dh2 < 0)
                    cltpt.Y -= dh2 = -dh2;

                tile.node.style.width = Math.round(dw2) + "px";
                tile.node.style.height = Math.round(dh2) + "px";
                tile.node.style.left = Math.round(cltpt.X) + "px";
                tile.node.style.top = Math.round(cltpt.Y) + "px";
            }
        },
        RebuildElement: function () {
            if (!this.visible)
                return;
            if (this.resolutions.length <= 0)
                return;

            var rx = this.map.ToMapDistX(1);
            var sidx = this.findScale(rx);
            var sx = this.resolutions[sidx] * this.tileWidth;
            var sy = this.resolutions[sidx] * this.tileHeight;

            var UL = this.map.ToMapPoint(0, 0);
            var DR = this.map.ToMapPoint(this.map.getClientWidth(), this.map.getClientHeight());
            var bX1 = Math.floor((Math.max(UL.X, this.extent.xmin) - this.origin.x) / sx);
            var bY1 = Math.floor((this.origin.y - Math.min(UL.Y, this.extent.ymax)) / sy);
            var bX2 = Math.ceil((Math.min(DR.X, this.extent.xmax) - this.origin.x) / sx);
            var bY2 = Math.ceil((this.origin.y - Math.max(DR.Y, this.extent.ymin)) / sy);


            for (var j = bY1; j < bY2; j++) {
                for (var i = bX1; i < bX2; i++) {
                    this.addTile(this.resolutions[sidx], i, j, sidx);
                }
            }

            var tobeRemove = [];
            for (var t = 0; t < this.tiles.length; t++) {
                var tile = this.tiles[t];
                var tileNode = tile.node;
                if (tile.level != sidx + 1) {
                    tile.node.parentNode.removeChild(tile.node);
                    tobeRemove.push(tile);
                }
            }


            for (t = 0; t < tobeRemove.length; t++) {
                this.tiles.splice(this.tiles.indexOf(tobeRemove[t]), 1);
            }
        }
    })
    return tl;
})();