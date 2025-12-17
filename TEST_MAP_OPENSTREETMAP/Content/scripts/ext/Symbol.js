sg.symbols = sg.symbols || (function () {


    var simpleFillStyleImg = {
        STYLE_BACKWARD_DIAGONAL: "data/BackwardDiagonal.png",
        STYLE_CROSS: "data/Cross.png",
        STYLE_DIAGONAL_CROSS: "data/DiagonalCross.png",
        STYLE_FORWARD_DIAGONAL: "data/Diagonal.png",
        STYLE_HORIZONTAL: "data/Horizontal.png",
        STYLE_VERTICAL: "data/Vertical.png"
    };


    var componentToHex = function (c) {
        var hex = c.toString(16);
        return hex.length == 1 ? "0" + hex : hex;
    }

    var rgbToHex = function (r, g, b) {
        return "#" + componentToHex(r) + componentToHex(g) + componentToHex(b);
    }


    var setOutline = function (shape, lineSym) {
        if (lineSym && lineSym.style != sg.symbols.SimpleLineSymbol.STYLE_NULL) {
            shape.attr({
                "stroke": rgbToHex(lineSym.color.r, lineSym.color.g, lineSym.color.b)
            });
            shape.attr({
                "stroke-width": lineSym.width
            });
            shape.attr({
                "stroke-dasharray": strokeDashArrays[lineSym.style]
            });
        }
    }


    var symbols = {};

    symbols.Symbol = sg.Class.extend({
        type: null,
        color: null,
        setType: function () {
            this.type = type;
            return this;
        },
        setColor: function (color) {
            this.color = color;
            return this;
        },
        toJson: function () {
            ;
        },
        draw: function (surface, geometry) {
            ;
        }

    });
    symbols.LineSymbol = symbols.Symbol.extend({

        initialize: function () {
            this.color = new sg.Color(50, 50, 100, 0.8);
        },

        width: null,
        setWidth: function (width) {
            this.width = width;
            return this;
        }
    });
    symbols.FillSymbol = symbols.Symbol.extend({
        initialize: function () {
            this.color = new sg.Color(128, 255, 128, 0.8);
            this.outline = new sg.symbols.SimpleLineSymbol();
        },
        outline: null,
        setOutline: function (outline) {
            this.outline = outline;
            return this;
        }
    });
    symbols.MarkerSymbol = symbols.Symbol.extend({
        initialize: function () {
            this.color = new sg.Color(128, 255, 128, 0.8);
        },
        angle: 0,
        size: 8,
        xoffset: 0,
        yoffset: 0,
        setAngle: function (angle) {
            this.angle = angle;
            return this;
        },
        setOffset: function (x, y) {
            this.xoffset = x;
            this.yoffset = y;
            return this;
        },
        setSize: function (size) {
            this.size = size;
            return this;
        },
        toJson: function () {
            return ""
        }
    });

    symbols.SimpleMarkerSymbol = symbols.MarkerSymbol.extend({
        initialize: function (style, size, outline, color) {
            symbols.MarkerSymbol.prototype.initialize.call(this);
            this.type = "simpleMarkerSymbol";
            if (style)
                this.style = style;
            if (typeof (size) == "number")
                this.size = size;
            if (outline instanceof sg.symbols.SimpleLineSymbol)
                this.outline = outline;
            if (color instanceof sg.Color)
                this.color = color;
        },
        path: null,
        outline: null,
        style: "STYLE_CIRCLE",
        setPath: function (path) {
            this.path = path;
            return this;
        },
        setOutline: function (outline) {
            this.outline = outline;
            return this;
        },
        setStyle: function (style) {
            if (!(style in sg.symbols.SimpleMarkerSymbol))
                throw "Invalid SimpleMarkerSymbol Style";
            this.style = style;
            return this;
        },
        draw: function (layer, geometry) {
            var surface = layer.surface_;
            var pts;
            var shape;

            if (geometry instanceof sg.geometry.MultiPoint) {
                pts = geometry.parts;
                surface = surface.group();
            }
            else if (geometry instanceof sg.geometry.Point) {
                pts = [geometry];
            }
            for (var i = 0; i < pts.length; i++) {
                switch (this.style) {
                    case sg.symbols.SimpleMarkerSymbol.STYLE_CIRCLE:
                        var shape = surface.circle(this.size / 2, this.size / 2, this.size / 2);
                        shape.attr({
                            fill: rgbToHex(this.color.r, this.color.g, this.color.b),
                            "fill-opacity": this.color.a
                        });
                        setOutline(shape, this.outline);
                        break;
                    case sg.symbols.SimpleMarkerSymbol.STYLE_SQUARE:
                        var shape = surface.rect(0, 0, this.size, this.size);
                        shape.attr({
                            fill: rgbToHex(this.color.r, this.color.g, this.color.b),
                            "fill-opacity": this.color.a
                        });
                        setOutline(shape, this.outline);
                        break;
                    case sg.symbols.SimpleMarkerSymbol.STYLE_CROSS:
                        var h = this.size / 2;
                        var shape = surface.path("M" + (0) + " " + (this.size / 2) + "L" + this.size + " " + (this.size / 2) + " M" + (this.size / 2) + " " + (0) + "L" + (this.size / 2) + " " + this.size);
                        shape.attr({
                            stroke: rgbToHex(this.color.r, this.color.g, this.color.b),
                            "stroke-opacity": this.color.a
                        });
                        shape.attr({ "stroke-width": this.size / 4 });
                        break;
                    case sg.symbols.SimpleMarkerSymbol.STYLE_X:
                        var h = this.size / 2;
                        var shape = surface.path("M" + (0) + " " + (0) + "L" + this.size + " " + this.size + " M" + this.size + " " + (0) + "L" + (0) + " " + this.size);
                        shape.attr({
                            stroke: rgbToHex(this.color.r, this.color.g, this.color.b),
                            "stroke-opacity": this.color.a
                        });
                        shape.attr({ "stroke-width": this.size / 4 });
                        break;
                    case sg.symbols.SimpleMarkerSymbol.STYLE_DIAMOND:
                        var diamondStr = "M p1x p1y L p2x p2y L p3x p3y L p4x p4y Z";
                        var h = this.size / 2;
                        diamondStr = diamondStr.replace("p1x", h);
                        diamondStr = diamondStr.replace("p1y", 0);
                        diamondStr = diamondStr.replace("p2x", this.size);
                        diamondStr = diamondStr.replace("p2y", h);
                        diamondStr = diamondStr.replace("p3x", h);
                        diamondStr = diamondStr.replace("p3y", this.size);
                        diamondStr = diamondStr.replace("p4x", 0);
                        diamondStr = diamondStr.replace("p4y", h);
                        var shape = surface.path(diamondStr);
                        shape.attr({
                            "fill": rgbToHex(this.color.r, this.color.g, this.color.b),
                            "fill-opacity": this.color.a
                        });
                        setOutline(shape, this.outline);
                        break;
                    case sg.symbols.SimpleMarkerSymbol.STYLE_PATH:
                        var shape = surface.path(this.path);
                        shape.attr({
                            "fill": rgbToHex(this.color.r, this.color.g, this.color.b),
                            "fill-opacity": this.color.a
                        });
                        setOutline(shape, this.outline);
                        break;
                }
                if (this.outline && this.outline.style != sg.symbols.SimpleLineSymbol.STYLE_NULL) {
                    setOutline(shape, this.outline);
                }
            }


            if (geometry instanceof sg.geometry.MultiPoint) {
                shape = surface;
            }

            return shape;
        },
        toXml: function () {
            var root = document.createElement("root");
            var symElem = document.createElement("Symbol");

            var typeElem = document.createElement("Type");
            typeElem.innerHTML = "SimpleMarkerSymbol";

            var colorElem = document.createElement("Color");
            colorElem.innerHTML = this.color.r + "," + this.g + "," + this.b + "," + (this.a * 255);

            var styleElem = document.createElement("Style");
            styleElement.innerHTML = this.style;

            var sizeElement = document.createElement("Size");
            sizeElement.innerHTML = this.size;

            var xOffsetElem = document.createElement("XOffset");
            xOffsetElement.innerHTML = this.xoffset;

            var yOffsetElem = document.createElement("XOffset");
            yOffsetElem.innerHTML = this.yoffset;

            symElem.appendChild(colorElem);
            symElem.appendChild(styleElem);
            symElem.appendChild(sizeElement);
            symElem.appendChild(xOffsetElem);
            symElem.appendChild(yOffsetElem);
            root.appendChild(symElem);
            return root.innerHTML;
        },
        statics: {
            STYLE_CROSS: "STYLE_CROSS",
            STYLE_CIRCLE: "STYLE_CIRCLE",
            STYLE_DIAMOND: "STYLE_DIAMOND",
            STYLE_PATH: "STYLE_PATH",
            STYLE_SQUARE: "STYLE_SQUARE",
            STYLE_X: "STYLE_X"
        }
    });

    symbols.SimpleFillSymbol = symbols.FillSymbol.extend({
        style: "STYLE_SOLID",
        initialize: function (style, outline, color) {
            symbols.FillSymbol.prototype.initialize.call(this);
            this.type = "simpleFillSymbol";
            if (style)
                this.style = style;
            if (outline instanceof sg.symbols.SimpleLineSymbol)
                this.outline = outline;
            if (color instanceof sg.Color)
                this.color = color;
        },
        setStyle: function (style) {

            if (!(style in sg.symbols.SimpleFillSymbol))
                throw "Invalid SimpleFillSymbol Style";

            this.style = style;
            return this;
        },

        draw: function (layer, geometry) {
            var pathStr = "";
            var map = layer.getMap();
            var surface_ = layer.surface_;
            var shape;


            pathStr = geometry.createPathStr(map);

            shape = surface_.path(pathStr);
            shape.attr({
                "fill-rule": "evenodd",
                "fill": this.style != "STYLE_SOLID" ? "url('" + simpleFillStyleImg[this.style] + "')" : rgbToHex(this.color.r, this.color.g, this.color.b),
                "fill-opacity": this.color.a
            });
            var pattern = document.getElementById(shape.patternId);
            if (pattern) {
                pattern.setAttribute("width", "16");
                pattern.setAttribute("height", "16");
            }

            //            if (this.style && this.style in simpleFillStyleImg) {
            //                shape.attr({
            //                    "fill": "url('" + simpleFillStyleImg[this.style] + "')"
            //                });
            //            }
            //            else {
            //                shape.attr({
            //                    "fill": rgbToHex(this.color.r, this.color.g, this.color.b)
            //                });
            //            }

            if (this.outline && this.outline.style != sg.symbols.SimpleLineSymbol.STYLE_NULL) {
                setOutline(shape, this.outline);
            }

            return shape;
        },
        toXml: function () {
            var root = document.createElement("root");
            var symElem = document.createElement("Symbol");
            var typeElem = document.createElement("Type");
            typeElem.innerHTML = "SimpleMarkerSymbol";

            var colorElem = document.createElement("Color");
            colorElem.innerHTML = this.color.r + "," + this.g + "," + this.b + "," + (this.a * 255);

            var styleElem = document.createElement("Style");
            styleElement.innerHTML = this.style;

            var outlineElem = document.createElement("Outline");
            //outlineElem.innerHTML = 

        },
        statics: {
            STYLE_BACKWARD_DIAGONAL: "STYLE_BACKWARD_DIAGONAL",
            STYLE_CROSS: "STYLE_CROSS",
            STYLE_DIAGONAL_CROSS: "STYLE_DIAGONAL_CROSS",
            STYLE_FORWARD_DIAGONAL: "STYLE_FORWARD_DIAGONAL",
            STYLE_HORIZONTAL: "STYLE_HORIZONTAL",
            STYLE_NULL: "STYLE_NULL",
            STYLE_SOLID: "STYLE_SOLID",
            STYLE_VERTICAL: "STYLE_VERTICAL"
        }
    });

    symbols.SimpleLineSymbol = symbols.LineSymbol.extend({
        initialize: function (style, color, width) {
            symbols.LineSymbol.prototype.initialize.call(this);

            this.type = "simpleLineSymbol";
            if (style)
                this.style = style;
            if (color instanceof sg.Color)
                this.color = color;
            if (typeof (width) == "number")
                this.width = width;
        },
        style: "STYLE_SOLID",
        setStyle: function (style) {

            if (!(style in sg.symbols.SimpleLineSymbol))
                throw "Invalid SimpleLineSymbol Style";

            this.style = style;
            return this;
        },
        draw: function (layer, geometry) {
            var shape;
            var map = layer.getMap();
            var surface_ = layer.surface_;
            var rStr = geometry.createPathStr(map);
            shape = surface_.path(rStr);
            shape.attr({
                "fill": "none",
                "stroke": rgbToHex(this.color.r, this.color.g, this.color.b),
                "stroke-opacity": this.color.a
            });

            if (this.style != sg.symbols.SimpleLineSymbol.STYLE_NULL) {
                setOutline(shape, this);
            }
            return shape;
        },
        statics: {
            STYLE_DASH: "STYLE_DASH",
            STYLE_DASHDOT: "STYLE_DASHDOT",
            STYLE_DASHDOTDOT: "STYLE_DASHDOTDOT",
            STYLE_DOT: "STYLE_DOT",
            STYLE_LONGDASH: "STYLE_LONGDASH",
            STYLE_LONGDASHDOT: "STYLE_LONGDASHDOT",
            STYLE_NULL: "STYLE_NULL",
            STYLE_SHORTDASH: "STYLE_SHORTDASH",
            STYLE_SHORTDASHDOT: "STYLE_SHORTDASHDOT",
            STYLE_SHORTDASHDOTDOT: "STYLE_SHORTDASHDOTDOT",
            STYLE_SHORTDOT: "STYLE_SHORTDOT",
            STYLE_SOLID: "STYLE_SOLID"
        }
    });

    symbols.PictureFillSymbol = symbols.FillSymbol.extend({
        initialize: function (url, outline, width, height) {

            symbols.FillSymbol.prototype.initialize.call(this);

            this.type = "pictureFillSymbol";
            this.url = url;
            this.outline = outline;
            this.width = width;
            this.height = height;
        },
        type: "pictureFillSymbol",
        url: "",
        width: 0,
        height: 0,
        xscale: 1,
        yscale: 1,
        setUrl: function (url) {
            this.url = url;
            return this;
        },
        setOffset: function (x, y) {
            this.xoffset = x;
            this.yoffset = y;
            return this;
        },
        setWidth: function (width) {
            this.width = width;
            return this;
        },
        setHeight: function (height) {
            this.height = height;
            return this;
        },
        setXScale: function (xscale) {
            this.xscale = xscale;
            return this;
        },
        setYScale: function (yscale) {
            this.yscale = yscale;
            return this;
        },
        draw: function (layer, geometry) {
            var shape;
            var map = layer.getMap();
            var surface_ = layer.surface_;
            var pathStr = geometry.createPathStr(map);

            shape = surface_.path(pathStr);
            shape.attr({
                "fill": this.url ? "url('" + this.url + "')" : rgbToHex(this.color.r, this.color.g, this.color.b),
                "fill-opacity": this.color.a
            });
            var pattern = document.getElementById(shape.patternId);
            if (pattern) {
                var extent = geometry.getExtent();
                var leftTop = map.FromMapPoint(extent.xmin, extent.ymax);
                var p_x = leftTop.X;
                var p_y = leftTop.Y;
                if (typeof (this.xoffset) == "number")
                    p_x += this.xoffset;
                if (typeof (this.yoffset) == "number")
                    p_y += this.yoffset;
                pattern.setAttribute("x", p_x);
                pattern.setAttribute("y", p_y);
                pattern.setAttribute("width", this.width);
                pattern.setAttribute("height", this.height);
                pattern.img.setAttribute("transform", "scale(" + this.xscale + "," + this.yscale + ")");
            }


            if (this.outline && this.outline.style != sg.symbols.SimpleLineSymbol.STYLE_NULL) {
                setOutline(shape, this.outline);
            }
            return shape;
        }
    });

    symbols.PictureMarkerSymbol = symbols.MarkerSymbol.extend({
        initialize: function (url, width, height) {
            symbols.MarkerSymbol.prototype.initialize.call(this);

            this.url = url;
            this.width = width;
            this.height = height;
            this.type = "pictureMarkerSymbol";
        },
        width: 0,
        height: 0,
        url: "",
        setWidth: function (width) {
            this.width = width;
            return this;
        },
        setHeight: function (height) {
            this.height = height;
            return this;
        },
        setUrl: function (url) {
            this.url = url;
            return this;
        },
        draw: function (layer, geometry) {
            var surface = layer.surface_;

            var pts;

            if (geometry instanceof sg.geometry.MultiPoint) {
                pts = geometry.parts;
                surface = surface.group();
            }
            else if (geometry instanceof sg.geometry.Point) {
                pts = [geometry];
            }


            for (var i = 0; i < pts.length; i++) {
                shape = surface.image(this.url, 0, 0, this.width, this.height);
                if (this.color) {
                    shape.attr({
                        "opacity": this.color.a
                    });
                }
            }


            if (geometry instanceof sg.geometry.MultiPoint) {
                shape = surface;
            }

            return shape;
        }
    });

    symbols.Font = sg.Class.extend({
        initialize: function (size_or_json, style, variant, weight, family) {
            this.size = typeof (size_or_json) == "number" ? size_or_json : 12;
            this.style = typeof (style) == "string" ? style : "normal";
            this.variant = typeof (variant) == "string" ? variant : "normal";
            this.weight = typeof (weight) == "string" ? weight : "normal";
            this.family = typeof (family) == "string" ? family : "normal";
        },
        decoration: "none", //"underline" | "line-through" | "none"
        family: "",
        size: 12,
        style: "normal",
        variant: "normal",
        weight: "normal",

        setDecoration: function (decoration) {
            this.decoration = decoration;
            return this;
        },
        setFamily: function (family) {
            this.family = family;
            return this;
        },
        setSize: function (size) {
            this.size = size;
            return this;
        },
        setStyle: function (style) {
            this.style = style;
            return this;
        },
        setVariant: function (variant) {
            this.variant = variant;
            return this;
        },
        setWeight: function (weight) {
            this.weight = weight;
            return this;
        },
        statics: {
            STYLE_ITALIC: "italic",
            STYLE_NORMAL: "normal",
            STYLE_OBLIQUE: "oblique",
            VARIANT_NORMAL: "normal",
            VARIANT_SMALLCAPS: "small-caps",
            WEIGHT_BOLD: "bold",
            WEIGHT_BOLDER: "bolder",
            WEIGHT_LIGHTER: "lighter",
            WEIGHT_NORMAL: "normal"
        }
    });

    symbols.TextSymbol = symbols.Symbol.extend({
        initialize: function (text_or_json, font, color) {
            this.text = text_or_json;
            this.type = "TextSymbol";
            this.color = color instanceof sg.Color ? color : new sg.Color(0, 0, 0, 1);
            this.font = font instanceof sg.symbols.Font ? font : new sg.symbols.Font();
        },
        align: "middle", //deprecated
        angle: 0,
        decoration: "none", //deprecated
        font: null,
        horizontalAlignment: "center",
        kerning: true,
        rotated: false,
        text: "",
        verticalAlignment: "center",
        xoffset: 0,
        yoffset: 0,
        setAlign: function (p) {
            thsi.align = p;
        },
        setAngle: function (p) {
            this.angle = p;
        },
        setColor: function (p) {
            this.color = p;
        },
        setFont: function (p) {
            if (p instanceof sg.symbols.Font)
                this.font = p;
        },
        setDecoration: function (p) {
            this.decoration = p;
        },
        setKerning: function (p) {
            this.kerning = p;
        },
        setOffset: function (x, y) {
            this.xoffset = x;
            this.yoffset = y;
        },
        setRotated: function (p) {
            this.rotated = p;
        },
        setText: function (p) {
            this.text = p;
        },
        setVerticalAlignment: function (p) {
            this.verticalAlighment = p;
        },
        toJson: function () {
            return "";
        },
        draw: function (layer, geometry) {
            var map = layer.getMap();
            var surface_ = layer.surface_;
            var shape;


            var pts;

            if (geometry instanceof sg.geometry.MultiPoint) {
                pts = geometry.parts;
                surface_ = surface_.group();
            }
            else if (geometry instanceof sg.geometry.Point) {
                pts = [geometry];
            }

            for (var i = 0; i < pts.length; i++) {
                var pt = pts[i];
                var mapPt = map.FromMapPoint(pt.x, pt.y);
                shape = surface_.text(0, 0, this.text);
                shape.attr({
                    'fill': rgbToHex(this.color.r, this.color.g, this.color.b),
                    "fill-opacity": this.color.a,
                    'font-style': this.font.style,
                    'font-variant': this.font.variant,
                    //'stroke' : "none",
                    'font-family': this.font.family,
                    'kerning': this.kerning ? this.font.kerning : "",
                    'font-size': this.font.size,
                    'text-anchor': this.align,
                    'text-decoration': this.font.decoration,
                    'font-weight': this.font.weight
                })
            }
            if (geometry instanceof sg.geometry.MultiPoint) {
                shape = surface_;
            }
            return shape;
        },
        statics: {
            ALIGN_END: "end", //The end of the text string is aligned with the point.
            ALIGN_MIDDLE: "middle", //The center of the text string is aligned with the point.
            ALIGN_START: "start", //The beginning of the text string is aligned with the point.
            DECORATION_LINETHROUGH: "line-through", //Text has a lined striked through it.
            DECORATION_NONE: "none", //Text has no decoration.
            DECORATION_OVERLINE: "overline", //Text has a line along the top.
            DECORATION_UNDERLINE: "underline"	//Text is underlined.
        }
    });


    var strokeDashArrays = {};
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_DASH] = "_";
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_DASHDOT] = "_.";
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_DASHDOTDOT] = "_..";
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_DOT] = ".";
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_LONGDASH] = "~";
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_LONGDASHDOT] = "~.";
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_SHORTDASH] = "-";
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_SHORTDASHDOT] = "-.";
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_SHORTDASHDOTDOT] = "-..";
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_SHORTDOT] = ".";
    strokeDashArrays[symbols.SimpleLineSymbol.STYLE_SOLID] = "";

    return symbols;
} ())


