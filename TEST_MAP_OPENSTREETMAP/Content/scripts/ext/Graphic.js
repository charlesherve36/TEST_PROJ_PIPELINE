sg.Graphic = sg.Graphic || (function () {

    var defaultLine = new sg.symbols.SimpleLineSymbol().setColor(new sg.Color(50, 50, 100, 0.8)).setWidth(2).setStyle(sg.symbols.SimpleLineSymbol.STYLE_SOLID);
    var defaultFillOutline = new sg.symbols.SimpleLineSymbol().setColor(new sg.Color(10, 10, 10)).setWidth(2).setStyle(sg.symbols.SimpleLineSymbol.STYLE_SOLID);
    var defaultFill = new sg.symbols.SimpleFillSymbol().setColor(new sg.Color(128, 255, 128, 0.8)).setOutline(defaultFillOutline);
    var defaultMarkOutline = defaultFillOutline;
    var defaultMark = new sg.symbols.SimpleMarkerSymbol().setStyle(sg.symbols.SimpleMarkerSymbol.STYLE_CIRCLE).setSize(8).setColor(new sg.Color(128, 255, 128, 0.8)).setOutline(defaultMarkOutline);
    var defaultFont = new sg.symbols.Font();

    var defaultSymbol = {
        fill: defaultFill,
        line: defaultLine,
        marker: defaultMark
    };

    var setOutline = function (shape, lineSym) {
        if (lineSym && lineSym.style != sg.symbols.SimpleLineSymbol.STYLE_NULL) {
            shape.attr({
                "stroke": rgbToHex(lineSym.color.r, lineSym.color.g, lineSym.color.b)
            });
            shape.attr({
                "stroke-width": lineSym.width
            });
            switch (lineSym.style) {
                case sg.symbols.SimpleLineSymbol.STYLE_DASH:
                    shape.attr({ "stroke-dasharray": "_" });
                    break;
                case sg.symbols.SimpleLineSymbol.STYLE_DASHDOT:
                    shape.attr({ "stroke-dasharray": "_." });
                    break;
                case sg.symbols.SimpleLineSymbol.STYLE_DASHDOTDOT:
                    shape.attr({ "stroke-dasharray": "_.." });
                    break;
                case sg.symbols.SimpleLineSymbol.STYLE_DOT:
                    shape.attr({ "stroke-dasharray": "." });
                    break;
                case sg.symbols.SimpleLineSymbol.STYLE_LONGDASH:
                    shape.attr({ "stroke-dasharray": "~" });
                    break;
                case sg.symbols.SimpleLineSymbol.STYLE_LONGDASHDOT:
                    shape.attr({ "stroke-dasharray": "~." });
                    break;
                case sg.symbols.SimpleLineSymbol.STYLE_SHORTDASH:
                    shape.attr({ "stroke-dasharray": "-" });
                    break;
                case sg.symbols.SimpleLineSymbol.STYLE_SHORTDASHDOT:
                    shape.attr({ "stroke-dasharray": "-." });
                    break;
                case sg.symbols.SimpleLineSymbol.STYLE_SHORTDASHDOTDOT:
                    shape.attr({ "stroke-dasharray": "-.." });
                    break;
                case sg.symbols.SimpleLineSymbol.STYLE_SHORTDOT:
                    shape.attr({ "stroke-dasharray": "." });
                    break;
                case sg.symbols.SimpleLineSymbol.STYLE_SOLID:
                    break;
                default:
                    break;
            }
        }
    }
    var gf = sg.Class.extend({
        initialize: function (geometry, symbol, attributes, infoTemplate) {
            this.shapes = [];
            this.attributes = {};
            //this.infoTemplate = new sg.InfoTemplate("Graphic Attributes", "${*}");
            this.infoTemplate = null;

            if (geometry instanceof sg.geometry.Geometry)
                this.geometry = geometry;

            if (symbol instanceof sg.symbols.Symbol)
                this.symbol = symbol;

            if (typeof (attribute) == "object")
                this.attributes = attributes;

        },
        layer: null,
        shapes: null,
        attributes: null,
        geometry: null,
        symbol: null,
        getInfoTemplate: function () {
            return this.infoTemplate;
        },
        setInfoTemplate: function (p) {
            this.infoTemplate = p;
            return this;
        },
        setSymbol: function (symbol) {
            this.symbol = symbol;
            this.draw();
            return this;
        },
        setGeometry: function (geometry) {
            this.geometry = geometry;
            this.draw();
            return this;
        },

        draw: function () {
            if (!this.geometry || !this.layer || !this.layer.getMap() || !this.layer.surface_)
                return;

            for (var i = 0; i < this.shapes.length; i++) {
                this.shapes[i].remove();
            }
            var sym = this.symbol;
            if (!sym && this.layer.renderer) {
                sym = this.layer.renderer.getSymbol(this);
                //this.symbol = sym;
            }
            this.symbol_ = sym;
            this._angle = this.symbol_.angle

            //            if (!this.symbol_) {
            //                //                if (this.geometry instanceof sg.geometry.Polygon) {
            //                //                    sym = sg.Graphic.defaultSymbol.fill;
            //                //                }
            //                //                else if (this.geometry instanceof sg.geometry.Polyline) {
            //                //                    sym = sg.Graphic.defaultSymbol.line;
            //                //                }
            //                //                else if (this.geometry instanceof sg.geometry.Point) {
            //                //                    sym = sg.Graphic.defaultSymbol.marker;
            //                //                }
            //                //return;
            //               //throw "There is no symbol in Graphic";
            //            }
            this.shapes = [];
            var map = this.layer.getMap();
            var surface_ = this.layer.surface_;
            var shape = sym.draw(this.layer, this.geometry);
            this.shapes.push(shape);

            if (sym instanceof sg.symbols.MarkerSymbol || sym instanceof sg.symbols.TextSymbol) {

                var shapes = null;
                var geoms = null;
                if (shape.shapes) {
                    shapes = shape.shapes;
                    geoms = this.geometry.parts;
                }
                else {
                    shapes = [shape];
                    geoms = [this.geometry];
                }

                for (var i = 0; i < shapes.length; i++) {
                    var mapPt = map.FromMapPoint(geoms[i].x, geoms[i].y);
                    var bbox = shapes[i].getBBox(true);
                    var tstr = "t" + (mapPt.X - (bbox.width / 2) + sym.xoffset) + " " + (mapPt.Y - (bbox.height / 2) + sym.yoffset) +
                "r" + sym.angle + " " + (bbox.width / 2) + " " + (bbox.height / 2)
                    shapes[i].transform(tstr);
                }
            }
            return this;
        },
        getLayer: function () {
            return this.layer;
        },
        hide: function () {
            if (this.shapes && this.shapes.length > 0) {
                for (var s = 0; s < this.shapes.length; s++) {
                    this.shapes[s].hide();
                }
            }
        },
        show: function () {
            if (this.shapes && this.shapes.length > 0) {
                for (var s = 0; s < this.shapes.length; s++) {
                    this.shapes[s].show();
                }
            }
        },
        statics: {
            defaultSymbol: defaultSymbol
        }
    });
    return gf;
})();