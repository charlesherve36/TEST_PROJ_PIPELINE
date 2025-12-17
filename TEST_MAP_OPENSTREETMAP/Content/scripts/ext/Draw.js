(function () {
    var sqrt3 = Math.sqrt(3);
    sg.Draw = sg.Class.extend({
        initialize: function (map, options) {
            this.map = map;
            this.hpack_ = this.map.getHPackage();
            this.container_ = this.map.getContainer();
            var that = this;

            this.tooltip = document.createElement("div");
            this.tooltip.style.display = "none";
            this.tooltip.setAttribute("class", "tooltip");
            this.container_.appendChild(this.tooltip);
            this.updateTooltip = function (e) {
                if (!that.tooltip)
                    return;
                var curPos = that.map.getCursorPosition(e);
                that.tooltip.style.left = (curPos.X + that.tooltipOffset.x) + "px";
                that.tooltip.style.top = (curPos.Y + that.tooltipOffset.y) + "px";

            };

            AttachEvent(this.container_, "mousemove", this.updateTooltip);


            this.fillSymbol = new sg.symbols.SimpleFillSymbol();
            this.fillSymbol.setColor(new sg.Color(128, 128, 255, 0.8));
            this.fillSymbol.outline.setWidth(2);
            this.markerSymbol = (new sg.symbols.SimpleMarkerSymbol()).setSize(16).setOutline(new sg.symbols.SimpleLineSymbol()).setColor(new sg.Color(255, 0, 0, 0.5));
            this.lineSymbol = new sg.symbols.SimpleLineSymbol();
            this.lineSymbol.setWidth(3).setColor(new sg.Color(255, 0, 0, 0.8));

            this.onClick_ = function (e) {
                if (e.detail >= 2) {
                    that.onDblClick_(e);
                    return;
                }
                var cpos = that.map.getCursorPosition(e);
                that.tPts.push(that.map.ToMapPoint(cpos.X, cpos.Y));

                var geom = that.createGeometry();
                if (that.clickCount_ <= 0) {
                    that.tg_ = new sg.Graphic();
                    if (geom instanceof sg.geometry.Polygon) {
                        that.tg_.symbol = that.fillSymbol;
                    }
                    else if (geom instanceof sg.geometry.LineString) {
                        that.tg_.symbol = that.lineSymbol;
                    }
                    else if (geom instanceof sg.geometry.Point || geom instanceof sg.geometry.MultiPoint) {
                        that.tg_.symbol = that.markerSymbol;
                    }
                }
                that.tg_.setGeometry(geom);
                that.map.drawingGraphicsLayer.add(that.tg_)

                that.clickCount_++;
            };
            this.onClickOnce_ = function (e) {
                var cpos = that.map.getCursorPosition(e);
                var mappt = that.map.ToMapPoint(cpos.X, cpos.Y);
                var pt = new sg.geometry.Point(mappt.X, mappt.Y);
                DetachEvent(that.hpack_, "click", that.onClickOnce_);
                that.trigger("draw-end", {
                    geometry: pt
                })

                that.tooltip.style.display = "none";

            };
            this.onMouseMove_ = function (e) {
                var cpos = that.map.getCursorPosition(e);
                that.tPts.push(that.map.ToMapPoint(cpos.X, cpos.Y));
                var geom = that.createGeometry();
                that.tg_.setGeometry(geom);
            };
            this.onMouseDown_ = function (e) {
                var cpos = that.map.getCursorPosition(e);
                that.tPts.push(that.map.ToMapPoint(cpos.X, cpos.Y));
                AttachEvent(that.hpack_, "mousemove", that.onMouseMove_);
                AttachEvent(that.hpack_, "mouseup", that.onMouseUp_);
                that.tg_ = new sg.Graphic();

                var geom = that.createGeometry();

                if (geom instanceof sg.geometry.Polygon || geom instanceof sg.geometry.Extent) {
                    that.tg_.symbol = that.fillSymbol;
                }
                else if (geom instanceof sg.geometry.LineString) {
                    that.tg_.symbol = that.lineSymbol;
                }
                else if (geom instanceof sg.geometry.Point) {
                    that.tg_.symbol = that.markerSymbol;
                }
                that.tg_.setGeometry(geom);
                that.map.drawingGraphicsLayer.add(that.tg_)

            };
            this.onDblClick_ = function (e) {

                var cpos = that.map.getCursorPosition(e);
                that.tPts.push(that.map.ToMapPoint(cpos.X, cpos.Y));
                DetachEvent(that.hpack_, "click", that.onClick_);
                DetachEvent(that.hpack_, "dblclick", that.onDblClick_);

                that.map.drawingGraphicsLayer.clear();

                var geom = that.createGeometry();
                if (geom instanceof sg.geometry.MultiPoint) {
                    geom.parts.splice(geom.parts.length - 1, 1);
                    geom.update();
                }

                that.trigger("draw-end", {
                    geometry: geom
                });

                that.clickCount_ = 0;
                that.tooltip.style.display = "none";


            };
            this.onMouseUp_ = function (e) {
                var cpos = that.map.getCursorPosition(e);
                that.tPts.push(that.map.ToMapPoint(cpos.X, cpos.Y));
                DetachEvent(that.hpack_, "mousemove", that.onMouseMove_);
                DetachEvent(that.hpack_, "mouseup", that.onMouseUp_);
                DetachEvent(that.hpack_, "mousedown", that.onMouseDown_);

                that.map.drawingGraphicsLayer.clear();
                that.trigger("draw-end", {
                    geometry: that.createGeometry()
                });
                that.tooltip.style.display = "none";
            };
        },
        createGeometry: function () {
            switch (this.currentType) {
                case sg.Draw.CIRCLE:
                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];
                    var r = Math.sqrt(Math.pow(ep.X - sp.X, 2) + Math.pow(ep.Y - sp.Y, 2));
                    var circle = new sg.geometry.Circle(new sg.geometry.Point(sp.X, sp.Y), {
                        numberOfPoints: 60,
                        radius: r
                    });
                    return circle;
                    break;
                case sg.Draw.DOWN_ARROW:
                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];
                    var maxx = Math.max(sp.X, ep.X);
                    var minx = Math.min(sp.X, ep.X);
                    var maxy = Math.max(sp.Y, ep.Y);
                    var miny = Math.min(sp.Y, ep.Y);
                    var width = Math.abs(maxx - minx);
                    var height = Math.abs(maxy - miny);
                    var hw = width / 2;
                    var hh = height / 2;
                    var tw = width / 3;
                    var th = height / 3;
                    var p1 = new sg.geometry.Point(minx + tw, maxy);
                    var p2 = new sg.geometry.Point(maxx - tw, maxy);
                    var p3 = new sg.geometry.Point(maxx - tw, maxy - hh);
                    var p4 = new sg.geometry.Point(maxx, maxy - hh);
                    var p5 = new sg.geometry.Point(minx + hw, miny);
                    var p6 = new sg.geometry.Point(minx, miny + hh);
                    var p7 = new sg.geometry.Point(minx + tw, miny + hh);
                    var p8 = new sg.geometry.Point(minx + tw, maxy);
                    var polygon = new sg.geometry.Polygon();
                    var ring = new sg.geometry.LinearRing();
                    ring.path = [p1, p2, p3, p4, p5, p6, p7, p8];
                    polygon.addRing(ring);
                    return polygon;
                    break;
                case sg.Draw.ELLIPSE:
                    var nop = 60;
                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];
                    var a = Math.abs(ep.X - sp.X);
                    var b = Math.abs(ep.Y - sp.Y);
                    var polygon = new sg.geometry.Polygon();
                    var ring = new sg.geometry.LinearRing;
                    var da = 360 / nop;
                    var c = nop + 2;
                    while (--c) {
                        var rad = (da * c) / 180 * Math.PI;
                        var x = sp.X + a * Math.cos(rad);
                        var y = sp.Y + b * Math.sin(rad);
                        ring.path.push(new sg.geometry.Point(x, y));
                    }
                    polygon.addRing(ring);
                    return polygon;
                    break;
                case sg.Draw.EXTENT:

                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];


                    var xmin = Math.min(sp.X, ep.X);
                    var ymin = Math.min(sp.Y, ep.Y);
                    var xmax = Math.max(sp.X, ep.X);
                    var ymax = Math.max(sp.Y, ep.Y);

                    var extent = new sg.geometry.Extent(xmin, ymin, xmax, ymax);
                    return extent;

                    break;
                case sg.Draw.FREEHAND_POLYGON:

                    var polygon = new sg.geometry.Polygon();
                    var ring = new sg.geometry.LinearRing();
                    for (var i = 0; i < this.tPts.length; i++) {
                        ring.path.push(new sg.geometry.Point(this.tPts[i].X, this.tPts[i].Y));
                    }
                    polygon.addRing(ring);
                    return polygon;
                    break;
                case sg.Draw.FREEHAND_LINESTRING:
                    var polyline = new sg.geometry.LineString();
                    var path = [];
                    for (var i = 0; i < this.tPts.length; i++) {
                        path.push(new sg.geometry.Point(this.tPts[i].X, this.tPts[i].Y));
                    }
                    //polyline.addPath(path);
                    polyline.path = path;
                    return polyline;
                    break;
                case sg.Draw.LEFT_ARROW:
                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];
                    var maxx = Math.max(sp.X, ep.X);
                    var minx = Math.min(sp.X, ep.X);
                    var maxy = Math.max(sp.Y, ep.Y);
                    var miny = Math.min(sp.Y, ep.Y);
                    var width = Math.abs(maxx - minx);
                    var height = Math.abs(maxy - miny);
                    var hw = width / 2;
                    var hh = height / 2;
                    var tw = width / 3;
                    var th = height / 3;
                    var p1 = new sg.geometry.Point(minx, maxy - hh);
                    var p2 = new sg.geometry.Point(minx + hw, maxy);
                    var p3 = new sg.geometry.Point(minx + hw, maxy - th);
                    var p4 = new sg.geometry.Point(maxx, maxy - th);
                    var p5 = new sg.geometry.Point(maxx, miny + th);
                    var p6 = new sg.geometry.Point(minx + hw, miny + th);
                    var p7 = new sg.geometry.Point(minx + hw, miny);
                    var p8 = new sg.geometry.Point(minx, maxy - hh);
                    var polygon = new sg.geometry.Polygon();
                    var ring = new sg.geometry.LinearRing();
                    ring.path = [p1, p2, p3, p4, p5, p6, p7, p8];
                    polygon.addRing(ring);
                    return polygon;
                    break;
                case sg.Draw.LINE:
                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];
                    var polyline = new sg.geometry.LineString();
                    polyline.path = [new sg.geometry.Point(sp.X, sp.Y), new sg.geometry.Point(ep.X, ep.Y)];
                    return polyline;
                    break;
                case sg.Draw.MULTI_POINT:
                    var multiPoint = new sg.geometry.MultiPoint();
                    for (var i = 0; i < this.tPts.length; i++) {
                        var pt = new sg.geometry.Point(this.tPts[i].X, this.tPts[i].Y);
                        multiPoint.parts.push(pt);
                    }
                    multiPoint.update();
                    return multiPoint;
                    break;
                case sg.Draw.POINT:
                    break;
                case sg.Draw.POLYGON:
                    var polygon = new sg.geometry.Polygon();
                    var ring = new sg.geometry.LinearRing();
                    for (var i = 0; i < this.tPts.length; i++) {
                        ring.path.push(new sg.geometry.Point(this.tPts[i].X, this.tPts[i].Y));
                    }
                    polygon.addRing(ring);
                    return polygon;
                    break;
                case sg.Draw.LINESTRING:
                    var polyline = new sg.geometry.LineString();
                    var path = [];
                    for (var i = 0; i < this.tPts.length; i++) {
                        path.push(new sg.geometry.Point(this.tPts[i].X, this.tPts[i].Y));
                    }
                    polyline.path = path;
                    return polyline;
                    break;
                case sg.Draw.RECTANGLE:
                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];
                    var d1 = new sg.geometry.Point(sp.X, ep.Y);
                    var d2 = new sg.geometry.Point(ep.X, sp.Y);
                    var polygon = new sg.geometry.Polygon();
                    var ring = new sg.geometry.LinearRing();
                    ring.path = [new sg.geometry.Point(sp.X, sp.Y), d1, new sg.geometry.Point(ep.X, ep.Y), d2, new sg.geometry.Point(sp.X, sp.Y)];
                    polygon.addRing(ring);
                    return polygon;
                    break;
                case sg.Draw.RIGHT_ARROW:
                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];
                    var maxx = Math.max(sp.X, ep.X);
                    var minx = Math.min(sp.X, ep.X);
                    var maxy = Math.max(sp.Y, ep.Y);
                    var miny = Math.min(sp.Y, ep.Y);
                    var width = Math.abs(maxx - minx);
                    var height = Math.abs(maxy - miny);
                    var hw = width / 2;
                    var hh = height / 2;
                    var tw = width / 3;
                    var th = height / 3;
                    var p1 = new sg.geometry.Point(minx, maxy - th);
                    var p2 = new sg.geometry.Point(minx + hw, maxy - th);
                    var p3 = new sg.geometry.Point(minx + hw, maxy);
                    var p4 = new sg.geometry.Point(maxx, maxy - hh);
                    var p5 = new sg.geometry.Point(minx + hw, miny);
                    var p6 = new sg.geometry.Point(minx + hw, miny + th);
                    var p7 = new sg.geometry.Point(minx, miny + th);
                    var p8 = new sg.geometry.Point(minx, maxy - th);
                    var polygon = new sg.geometry.Polygon();
                    var ring = new sg.geometry.LinearRing();
                    ring.path = [p1, p2, p3, p4, p5, p6, p7, p8];
                    polygon.addRing(ring);
                    return polygon;
                    break;
                case sg.Draw.TRIANGLE:
                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];
                    var r = Math.sqrt(Math.pow(ep.X - sp.X, 2) + Math.pow(ep.Y - sp.Y, 2));
                    var polygon = new sg.geometry.Polygon();
                    var ring = new sg.geometry.LinearRing();

                    var p1 = new sg.geometry.Point(sp.X, sp.Y + r);
                    var p2 = new sg.geometry.Point(sp.X - r * (sqrt3 / 2), sp.Y - r / 2);
                    var p3 = new sg.geometry.Point(sp.X + r * (sqrt3 / 2), sp.Y - r / 2);
                    var p4 = new sg.geometry.Point(sp.X, sp.Y + r);
                    ring.path = [p1, p2, p3, p4];
                    polygon.addRing(ring);
                    return polygon;
                    break;
                case sg.Draw.UP_ARROW:
                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];
                    var maxx = Math.max(sp.X, ep.X);
                    var minx = Math.min(sp.X, ep.X);
                    var maxy = Math.max(sp.Y, ep.Y);
                    var miny = Math.min(sp.Y, ep.Y);
                    var width = Math.abs(maxx - minx);
                    var height = Math.abs(maxy - miny);
                    var hw = width / 2;
                    var hh = height / 2;
                    var tw = width / 3;
                    var th = height / 3;
                    var p1 = new sg.geometry.Point(minx + hw, maxy);
                    var p2 = new sg.geometry.Point(maxx, maxy - hh);
                    var p3 = new sg.geometry.Point(maxx - tw, maxy - hh);
                    var p4 = new sg.geometry.Point(maxx - tw, miny);
                    var p5 = new sg.geometry.Point(minx + tw, miny);
                    var p6 = new sg.geometry.Point(minx + tw, miny + hh);
                    var p7 = new sg.geometry.Point(minx, miny + hh);
                    var p8 = new sg.geometry.Point(minx + hw, maxy);
                    var polygon = new sg.geometry.Polygon();
                    var ring = new sg.geometry.LinearRing();
                    ring.path = [p1, p2, p3, p4, p5, p6, p7, p8];
                    polygon.addRing(ring);
                    return polygon;
                    break;
                case sg.Draw.ARROW:
                    var sp = this.tPts[0];
                    var ep = this.tPts[this.tPts.length - 1];
                    var maxx = Math.max(sp.X, ep.X);
                    var minx = Math.min(sp.X, ep.X);
                    var maxy = Math.max(sp.Y, ep.Y);
                    var miny = Math.min(sp.Y, ep.Y);
                    var width = Math.abs(maxx - minx);
                    var height = Math.abs(maxy - miny);
                    var hw = width / 2;
                    var hh = height / 2;
                    var tw = width / 3;
                    var th = height / 3;
                    var p1 = new sg.geometry.Point(minx + hw, maxy);
                    var p2 = new sg.geometry.Point(maxx, maxy - hh);
                    var p3 = new sg.geometry.Point(maxx - tw, maxy - hh);
                    var p4 = new sg.geometry.Point(maxx - tw, miny);
                    var p5 = new sg.geometry.Point(minx + tw, miny);
                    var p6 = new sg.geometry.Point(minx + tw, miny + hh);
                    var p7 = new sg.geometry.Point(minx, miny + hh);
                    var p8 = new sg.geometry.Point(minx + hw, maxy);
                    var polygon = new sg.geometry.Polygon();
                    var ring = new sg.geometry.LinearRing();
                    ring.path = [p1, p2, p3, p4, p5, p6, p7, p8];
                    polygon.addRing(ring);
                    return polygon;
                    break;
            }
        },


        tooltipOffset: {
            x: 10,
            y: -30
        },
        setTooltipContent: function (content) {
            if (!this.tooltip)
                return;

            this.tooltip.innerHTML = content;
        },


        deactivate: function () {
            this.tPts = [];
            this.map.drawingGraphicsLayer.clear();
            DetachEvent(this.hpack_, "mousedown", this.onMouseDown_);
            DetachEvent(this.hpack_, "mousemove", this.onMouseMove_);
            DetachEvent(this.hpack_, "mouseup", this.onMouseUp_);
            DetachEvent(this.hpack_, "click", this.onClickOnce_);
            DetachEvent(this.hpack_, "click", this.onClick_);
            DetachEvent(this.hpack_, "dblclick", this.onDblClick_);
            this.tooltip.style.display = "none";
        },

        activate: function (geometryType, options) {
            this.tPts = [];
            this.currentType = geometryType;

            this.map.drawingGraphicsLayer.clear();
            DetachEvent(this.hpack_, "mousedown", this.onMouseDown_);
            DetachEvent(this.hpack_, "mousemove", this.onMouseMove_);
            DetachEvent(this.hpack_, "mouseup", this.onMouseUp_);
            DetachEvent(this.hpack_, "click", this.onClickOnce_);
            DetachEvent(this.hpack_, "click", this.onClick_);
            DetachEvent(this.hpack_, "dblclick", this.onDblClick_);
            if (options && options.showToolTips) 
                this.tooltip.style.display = "block";
            else
                this.tooltip.style.display = "none";

            switch (geometryType) {
                case sg.Draw.CIRCLE:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.DOWN_ARROW:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.ELLIPSE:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.EXTENT:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.FREEHAND_POLYGON:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.FREEHAND_LINESTRING:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.LEFT_ARROW:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.LINE:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.MULTI_POINT:
                    this.clickCount_ = 0;
                    AttachEvent(this.hpack_, "click", this.onClick_);
                    AttachEvent(this.hpack_, "dblclick", this.onDblClick_);
                    this.setTooltipContent("Click to add point and double click to finish");
                    break;
                case sg.Draw.POINT:
                    AttachEvent(this.hpack_, "click", this.onClickOnce_);
                    this.setTooltipContent("Click to add point");
                    break;
                case sg.Draw.POLYGON:
                    this.clickCount_ = 0;
                    AttachEvent(this.hpack_, "click", this.onClick_);
                    AttachEvent(this.hpack_, "dblclick", this.onDblClick_);
                    this.setTooltipContent("Click to add point and double click to finish");
                    break;
                case sg.Draw.LINESTRING:
                    this.clickCount_ = 0;
                    AttachEvent(this.hpack_, "click", this.onClick_);
                    AttachEvent(this.hpack_, "dblclick", this.onDblClick_);
                    this.setTooltipContent("Click to add point and double click to finish");
                    break;
                case sg.Draw.RECTANGLE:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.RIGHT_ARROW:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.TRIANGLE:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.UP_ARROW:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                case sg.Draw.ARROW:
                    AttachEvent(this.hpack_, "mousedown", this.onMouseDown_);
                    this.setTooltipContent("Press down to start and let go to finish");
                    break;
                default:
                    this.tooltip.style.display = "none";
                    break;

            }



        },
        finishDrawing: function () {
            this.trigger("draw-end", {
                geometry: this.currentGeom_
            })
        },
        setFillSymbol: function (fillSymbol) {
            this.fillSymbol = fillSymbol;
        },
        setLineSymbol: function (lineSymbol) {
            this.lineSymbol = lineSymbol;
        },
        setMarkerSymbol: function (markerSymbol) {
            this.markerSymbol = markerSymbol;
        },
        setRespectDrawingVertexOrder: function (set) {
        },
        statics: {
            CIRCLE: 0,
            DOWN_ARROW: 1,
            ELLIPSE: 2,
            EXTENT: 3,
            FREEHAND_POLYGON: 4,
            FREEHAND_LINESTRING: 5,
            LEFT_ARROW: 6,
            LINE: 7,
            MULTI_POINT: 8,
            POINT: 9,
            POLYGON: 10,
            LINESTRING: 11,
            RECTANGLE: 12,
            RIGHT_ARROW: 13,
            TRIANGLE: 14,
            UP_ARROW: 15,
            ARROW: 16
        },
        events: ["draw-complete", "draw-end"]
    })

})();