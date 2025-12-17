sg.renderers = sg.renderers || (function () {
    var r = {};

    r.Renderer = sg.Class.extend({
        defaultSymbol: null,
        getSymbol: null,
        toJson: null,
        propotionalSymbolInfo: null,
        colorInfo: null,
        rotationInfo: null,

        getColor: function (graphic) {
            if (this.colorInfo) {
                var attrs = graphic.attributes;
                if (attrs) {
                    var value = parseFloat(attrs[this.colorInfo.field]);
                    var ratio = (value - this.colorInfo.minValue) / (this.colorInfo.maxValue - this.colorInfo.minValue);
                    var colorCount = this.colorInfo.colors.length;
                    if (colorCount >= 2) {
                        var interval = 1 / (colorCount - 1);
                        var t1 = ratio / interval;
                        var sidx = Math.floor(t1);
                        var eidx = sidx + 1;
                        var iRatio = t1 - sidx;
                        var sColor = this.colorInfo.colors[sidx];
                        var eColor = this.colorInfo.colors[eidx];


                        if (!eColor) {
                            var lColor = this.colorInfo.colors[this.colorInfo.colors.length - 1];
                            var iColor = new sg.Color(lColor.r, lColor.g, lColor.b, lColor.a);
                            return iColor;
                        }

                        var r = sColor.r + (eColor.r - sColor.r) * iRatio;
                        var g = sColor.g + (eColor.g - sColor.g) * iRatio;
                        var b = sColor.b + (eColor.b - sColor.b) * iRatio;
                        var a = sColor.a + (eColor.a - sColor.a) * iRatio;
                        var iColor = new sg.Color(r, g, b, a);
                        return iColor;
                    }
                }
            }
        },
        getRotationAngle: function (graphic) {
            if (this.rotationInfo) {
                var attrs = graphic.attributes;
                if (attrs) {
                    var value = parseFloat(attrs[this.rotationInfo.field]);
                    var result;
                    var type = this.rotationInfo.type;
                    if (type == "geographic") {
                        result = (360 - value) - 90;
                    }
                    else if (type == "arithmetic") {
                        result = value;
                    }
                    return result;
                }
            }
        },
        getSize: function (graphic) {
            if (this.propotionalSymbolInfo) {
                var attrs = graphic.attributes;
                if (attrs) {
                    var maxSize = this.propotionalSymbolInfo.maxSize;
                    var minSize = this.propotionalSymbolInfo.minSize;
                    var value = parseFloat(attrs[this.propotionalSymbolInfo.field]);
                    value = value > maxSize ? maxSize : value < minSize ? minSize : value;
                    return value;
                }
            }
        },

        setColorInfo: function (info) {
            if (info) {
                this.colorInfo = info;
            }

            return this;
        },
        setProportionalSymbolInfo: function (info) {
            if (info) {
                this.propotionalSymbolInfo = info;
            }
            return this;
        },
        setRotationInfo: function (info) {
            if (info) {
                this.rotationInfo = info;
            }
            return this;
        }
    })

    r.SimpleRenderer = r.Renderer.extend({
        initialize: function (defaultSymbol) {
            if (!(defaultSymbol instanceof sg.symbols.Symbol))
                throw "Default Symbol must be provided";
            this.defaultSymbol = defaultSymbol;
        },
        getSymbol: function (graphic) {
            if (!this.symbol)
                return this.defaultSymbol;

            var infoColor = this.getColor(graphic);
            var infoSize = this.getSize(graphic);
            var infoRotationAngle = this.getRotationAngle(graphic);

            if (infoColor !== undefined)
                this.symbol.setColor(infoColor);
            if (infoSize !== undefined) {
                if (this.symbol instanceof sg.symbols.LineSymbol)
                    this.symbol.setWidth(infoSize);
                else if (this.symbol instanceof sg.symbols.MarkerSymbol)
                    this.symbol.setSize(infoSize);
            }
            if (infoRotationAngle !== undefined && this.symbol.setAngle)
                this.symbol.setAngle(infoRotationAngle);

            return this.symbol;
        },
        toXml: function (includeRoot) {
            var rendererElem = document.createElement("Renderer");
            var symElem = document.createElement("Symbol");

            if (this.symbol instanceof sg.symbols.Symbol && this.symbol.toXml)
                symElem.innerHTML = this.symbol.toXml();

            rendererElem.appendChild(symElem);


            if (includeRoot) {
                var root = document.createElement("root");
                root.appendChild(rendererElem);
                return root.innerHTML;
            }
            else
                return rendererElem.innerHTML;
        },
        symbol: null
    });

    r.UniqueValueRenderer = r.Renderer.extend({
        initialize: function (defaultSymbol, attributeField, attributeField2, attributeField3, fieldDelimeter) {
            this.getSymbol = function (graphic) {
                var info = this.getUniqueValueInfo(graphic);
                return info ? info.symbol : this.defaultSymbol;
            }
            this.infos = [];

            if (!(defaultSymbol instanceof sg.symbols.Symbol))
                throw "Default Symbol must be provided";
            this.defaultSymbol = defaultSymbol;

            if (typeof (attributeField) != "string")
                throw "Attribute field must be provided";
            this.attributeField = attributeField;


            if (typeof (attributeField2) != "string")
                this.attributeField2 = attributeField;

            if (typeof (attributeField2) != "string")
                this.attributeField3 = attributeField;

        },
        attributeField: null,
        attributeField2: null,
        attributeField3: null,
        infos: null,
        getUniqueValueInfo: function (graphic) {
            for (var info = 0; info < this.infos.length; info++) {
                if (this.infos[info].value == graphic.attributes[this.attributeField])
                    return this.infos[info];
                if (this.attributeField2 && this.infos[info].value == graphic.attributes[this.attributeField2])
                    return this.infos[info];
                if (this.attributeField3 && this.infos[info].value == graphic.attributes[this.attributeField3])
                    return this.infos[info];
            }
        },
        addValue: function (value) {
            this.infos.push(value);
        },
        removeValue: function (value) {
            var idx = this.infos.indexOf(value);
            if (idx >= 0) {
                this.infos.splice(idx, 1);
            }
        },
        toXml: function () {
            ;
        }
    });

    r.ClassBreaksRenderer = r.Renderer.extend({
        initialize: function (defaultSymbol, attributeField) {
            this.getSymbol = function (graphic) {
                for (var info = 0; info < this.infos.length; info++)
                    if (this.infos[info].maxValue > graphic.attributes[this.attributeField] && this.infos[info].minValue <= graphic.attributes[this.attributeField])
                        return this.infos[info].symbol;
                return this.defaultSymbol;
            }
            this.infos = [];

            if (!(defaultSymbol instanceof sg.symbols.Symbol))
                throw "Default Symbol must be provided";
            this.defaultSymbol = defaultSymbol;

            if (typeof (attributeField) != "string")
                throw "Attribute field must be provided";
            this.attributeField = attributeField;
        },
        attributeField: null,
        infos: null,
        addBreak: function (brk) {
            this.infos.push(brk);
        },
        removeBreak: function (brk) {
            var idx = this.infos.indexOf(brk);
            if (idx >= 0) {
                this.infos.splice(idx, 1);
            }
        }
    });

    r.ScaleDependentRenderer = r.Renderer.extend({
        initialize: function (param) {
            this.getSymbol = function (graphic) {
                var ri = this.getRendererInfo(graphic);
                if (ri)
                    return ri.renderer.getSymbol(graphic);
            }
            this.rendererInfos = [];

            if (!param)
                throw "Parameter must be provided";

            if (Object.prototype.toString.call(param.rendererInfos) === '[object Array]') {
                this.rendererInfos = param.rendererInfos;
            }
        },
        rendererInfos: null,
        getRendererInfoByZoom: function (zoom) {
            for (var r = 0; r < this.rendererInfos.length; r++) {
                var ri = this.rendererInfos[r];
                if ((ri.minZoom <= zoom) && (ri.maxZoom >= zoom)) {
                    return ri;
                }
            }
        },

        setRendererInfos: function (rendererInfos) {
            if (Object.prototype.toString.call(rendererInfos) === '[object Array]')
                this.rendererInfos = rendererInfos;
        },

        getRendererInfo: function (graphic) {
            if (!(graphic instanceof sg.Graphic))
                return null;
            var layer = graphic.layer;
            if (!layer)
                return null;
            var map = layer.getMap();
            if (!map)
                return null;
            var trans = map.getTransformation();
            var scale, level;
            if (trans instanceof CachedLevelTransformation) {
                level = trans.getMapLevel();
                var ri = this.getRendererInfoByZoom(level);
                return ri;
            }
            if (trans instanceof ScaleTransformation) {
                var scale = trans.getScale();
                var ri = this.getRendererInfoByScale(scale);
                return ri;
            }
        },
        getRendererInfoByScale: function (scale) {
            for (var r = 0; r < this.rendererInfos.length; r++) {
                var ri = this.rendererInfos[r];
                if ((ri.minScale <= scale) && (ri.maxScale >= scale)) {
                    return ri;
                }
            }
        }
    });

    r.DotDensityRenderer = r.Renderer.extend({
        initialize: function (param) {
            if (!param)
                throw "parameters must be provided";

            if (!typeof (param.dotValue) == "number")
                throw "dotValue must be provided";
            this.dotValue = param.dotValue;

            if (!typeof (param.dotSize) == "number")
                throw "dotSize must be provided";
            this.dotSize = param.dotSize;

            if (!param.fields)
                throw "fields must be provided";
            this.fields = param.fields;

            if (param.dotShape)
                this.dotShape = param.dotShape;

            if (param.backgroundColor)
                this.backgroundColor = param.backgroundColor;


            this.canvas = document.createElement("canvas");
        },
        backgroundColor: new sg.Color(0, 0, 0, 1),
        dotShape: "square",
        dotSize: 2,
        dotValue: null,
        fields: null,
        outline: null,
        getSymbol: function (graphic) {
            var canvas = this.canvas;
            var ctx = canvas.getContext("2d");
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            var map = graphic.layer.getMap();
            var extent = graphic.geometry.getExtent();

            var distX = map.FromMapDistX(extent.getWidth());
            var distY = map.FromMapDistY(extent.getHeight());
            canvas.width = Math.abs(distX);
            canvas.height = Math.abs(distY);
            ctx.fillStyle = this.backgroundColor.toHex();
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            for (var f = 0; f < this.fields.length; f++) {
                var field = this.fields[f];
                var value = parseFloat(graphic.attributes[field.name]);
                var dotCount = Math.floor(value / this.dotValue);
                ctx.fillStyle = field.color.toHex();
                var c = 0;
                var ltPt = map.FromMapPoint(extent.xmin, extent.ymax);
                while (c < dotCount) {
                    var rndX = Math.random();
                    var rndY = Math.random();
                    var mapX = extent.xmin + extent.getWidth() * rndX;
                    var mapY = extent.ymax - extent.getHeight() * rndY;
                    if (graphic.geometry.contains(new sg.geometry.Point(mapX, mapY))) {
                        var mapPt = map.FromMapPoint(mapX, mapY);
                        ctx.fillRect((mapPt.X - ltPt.X) - (this.dotSize / 2), (mapPt.Y - ltPt.Y) - (this.dotSize / 2), this.dotSize, this.dotSize);
                        c++;
                    }
                }
            }
            var symbol = new sg.symbols.PictureFillSymbol(canvas.toDataURL(), new sg.symbols.SimpleLineSymbol(), canvas.width, canvas.height);
            symbol.setColor(this.backgroundColor);
            return symbol;
        },
        setBackgroundColor: function (color) {
            this.backgroundColor = color;
        },
        setDotSize: function (size) {
            this.dotSize = size;
        },
        setDotValue: function (value) {
            this.dotValue = value;
        },
        setOutline: function (outline) {
            this.outline = outline;
        }
    });

    return r;
} ())
