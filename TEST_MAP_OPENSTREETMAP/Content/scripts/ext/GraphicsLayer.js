
(function () {
    var patterng = /\${[\w:]*}/g;
    var pattern = /\${(\w*)}/;
    var handlerPattern = /\${((\w*):(\w*))}/;
    var defaultTemplateHandler = function (graphic) {
        var content = "";
        var idx = 0;
        for (var key in graphic.attributes) {
            if (idx % 2 == 0)
                content += "<div class='even-attribute'><span class='attribute-name'>" + key + "</span>:<span class='attribute-value'>" + graphic.attributes[key] + "</span></div>";
            else
                content += "<div class='odd-attribute'><span class='attribute-name'>" + key + "</span>:<span class='attribute-value'>" + graphic.attributes[key] + "</span></div>";
            idx++
        }
        return content;
    };

    var templateReplace = function (g, template) {
        var matches = template.match(patterng);
        if (matches) {
            for (var i = 0; i < matches.length; i++) {
                var sub = matches[i].replace("{", "").replace("$", "").replace("}", "").split(":");
                var value = "";
                if (sub.length <= 1)
                    value = g.attributes[sub[0]] ? g.attributes[sub[0]] : "";
                else {
                    if (window[sub[1]])
                        value = window[sub[1]].call(this, g.attributes[sub[0]], sub[0], g.attributes);
                }
                template = template.replace(matches[i], value);
            }
        }
        return template;
    };

    var triggerMouseDown = function (e) {
        e.preventDefault();
        e.graphic = this.g_;
        if (this.g_.layer && this.g_.layer.mouseEventEnabled)
            this.g_.layer.trigger("mouse-down", e);
    };

    var triggerMouseMove = function (e) {
        e.preventDefault();
        e.graphic = this.g_;
        if (this.g_.layer && this.g_.layer.mouseEventEnabled)
            this.g_.layer.trigger("mouse-move", e);
    };

    var triggerMouseOver = function (e) {
        e.preventDefault();
        e.graphic = this.g_;
        if (this.g_.layer && this.g_.layer.mouseEventEnabled)
            this.g_.layer.trigger("mouse-over", e);
    };
    var triggerMouseOut = function (e) {
        e.preventDefault();
        e.graphic = this.g_;
        if (this.g_.layer && this.g_.layer.mouseEventEnabled)
            this.g_.layer.trigger("mouse-out", e);
    };
    var triggerMouseUp = function (e) {
        e.preventDefault();
        e.graphic = this.g_;
        if (this.g_.layer && this.g_.layer.mouseEventEnabled)
            this.g_.layer.trigger("mouse-up", e);
    };
    var triggerClick = function (e) {
        e.preventDefault();
        e.graphic = this.g_;
        if (this.g_.layer && this.g_.layer.mouseEventEnabled)
            this.g_.layer.trigger("click", e);
    };
    var triggerDblClick = function (e) {
        e.preventDefault();
        e.graphic = this.g_;
        if (this.g_.layer && this.g_.layer.mouseEventEnabled)
            this.g_.layer.trigger("dbl-click", e);
    };

    var drag = function (e) {
        e.preventDefault();
        DetachEvent(this, "mousemove", drag);
        DetachEvent(this, "mouseup", dragEnd);
    }


    var dragEnd = function (e) {
        e.preventDefault();
        if (this.g_.layer.map_) {

            var gtem = this.g_.infoTemplate;
            var ltem = this.g_.layer.infoTemplate;


            var tem = gtem ? gtem : ltem;

            if (!tem)
                return;

            var iw = this.g_.layer.map_.infoWindow;
            var cpt = this.g_.layer.map_.getCursorPosition(e);
            var pt = this.g_.layer.map_.ToMapPoint(cpt.X, cpt.Y);
            pt = new sg.geometry.Point(pt.X, pt.Y);
            var content = "";
            var title = "";

            if (typeof (tem.content) == "function") {
                content = tem.content.call(this, this.g_);
            }
            else {
                var wildcardIdx = tem.content.indexOf("${*}");
                if (wildcardIdx >= 0) {
                    var content = defaultTemplateHandler(this.g_);
                }
                else {
                    content = templateReplace(this.g_, tem.content);
                }
            }
            title = templateReplace(this.g_, tem.title);
            iw.setContent(content);
            iw.setTitle(title);
            iw.show(pt);
        }
    }

    var openInfo = function (e) {
        AttachEvent(this, "mousemove", drag);
        AttachEvent(this, "mouseup", dragEnd);
    };

    var bindEvent = function (graphic) {
        for (var s = 0; s < graphic.shapes.length; s++) {
            graphic.shapes[s].element().g_ = graphic;
            AttachEvent(graphic.shapes[s].element(), "mousedown", triggerMouseDown);
            AttachEvent(graphic.shapes[s].element(), "mousedown", openInfo);
            AttachEvent(graphic.shapes[s].element(), "mouseover", triggerMouseOver);
            AttachEvent(graphic.shapes[s].element(), "mouseout", triggerMouseOut);
            AttachEvent(graphic.shapes[s].element(), "mouseup", triggerMouseUp);
            AttachEvent(graphic.shapes[s].element(), "mousemove", triggerMouseMove);
            AttachEvent(graphic.shapes[s].element(), "click", triggerClick);
            AttachEvent(graphic.shapes[s].element(), "dblclick", triggerDblClick);
        }
    };
    sg.GraphicsLayer = sg.Layer.extend({

        map_: null,
        surface_: null,
        svgContainer: null,
        lastScale: null,
        surface: null,
        graphics: null,
        maxScale: null,
        minScale: null,
        opacity: 1,
        maxScale: 0,
        minScale: 0,
        mouseEventEnabled: true,
        renderer: null,
        infoTemplate: null,
        visible: true,
        initialize: function () {
            //sg.layers.Layer.prototype.initialize.call(this);
            this.graphics = [];
            this.name = "Graphics Layer";
            this.title = "Graphics Layer";
        },

        getNode: function () {
            return this.node;
        },


        templateReplace: function (g, template) {
            var matches = template.match(patterng);
            if (matches) {
                for (var i = 0; i < matches.length; i++) {
                    var sub = matches[i].replace("{", "").replace("$", "").replace("}", "").split(":");
                    var value = "";
                    if (sub.length <= 1)
                        value = g.attributes[sub[0]] ? g.attributes[sub[0]] : "";
                    else {
                        if (window[sub[1]])
                            value = window[sub[1]].call(this, g.attributes[sub[0]], sub[0], g.attributes);
                    }
                    template = template.replace(matches[i], value);
                }
            }
            return template;
        },

        add: function (graphic) {
            var that = this;

            if (!(graphic instanceof sg.Graphic))
                return;
            graphic.layer = this;
            graphic.draw();
            bindEvent(graphic);
            this.graphics.push(graphic);
            this.trigger("graphic-add", graphic);
        },

        clear: function () {
            for (var i = 0; i < this.graphics.length; i++) {
                var graphic = this.graphics[i];
                if (!(graphic instanceof sg.Graphic)) {
                    return;
                }
                for (var j = 0; j < graphic.shapes.length; j++) {
                    graphic.shapes[j].remove();
                }
                graphic.shapes = [];
            }
            this.graphics = [];
        },

        setInfoTemplate: function (temp) {
            if (temp instanceof sg.InfoTemplate)
                this.infoTemplate = temp;
        },

        disableMouseEvents: function () {
            this.mouseEventEnabled = false;
        },

        enableMouseEvents: function () {
            this.mouseEventEnabled = true;
        },

        getMap: function () {
            return this.map_;
        },

        hide: function () {
            if (this.node)
                this.node.style.visibility = "hidden";
            this.visible = false;
        },


        isVisibleAtScale: function (p) {
            var minPass = this.minScale === 0 || p > this.minScale;
            var maxPass = this.maxScale === 0 || p < this.maxScale;

            return minPass && maxPass;
        },

        setMaxScale: function (p) {
            if (typeof (p) != "number")
                return;
            this.maxScale = p;

            if (this.map) {
                var currScale = this.map.getScale();
                if (!this.isVisibleAtScale(currScale)) {
                    this.node.style.visibility = "hidden";
                }
            }
        },

        setMinScale: function (p) {
            if (typeof (p) != "number")
                return;
            this.minScale = p;
            if (this.map) {
                var currScale = this.map.getScale();
                if (!this.isVisibleAtScale(currScale)) {
                    this.node.style.visibility = "hidden";
                }
            }
        },

        setVisibility: function (visible) {
            if (typeof (visible) == "boolean") {
                if (this.node)
                    this.node.style.visibility = visible ? "visible" : "hidden";
                this.visible = visible;
            }
        },

        setRenderer: function (renderer) {
            this.renderer = renderer;
            if (this.map)
                this.redraw();
        },

        redraw: function () {
            for (var g = 0; g < this.graphics.length; g++) {
                this.graphics[g].draw();
                bindEvent(this.graphics[g]);
            }
            this.RebuildElement();
            //this.UpdateElement();
        },

        remove: function (graphic) {
            if (!(graphic instanceof sg.Graphic)) {
                return;
            }
            for (var i = 0; i < graphic.shapes.length; i++) {
                graphic.shapes[i].remove();
            }
            graphic.shapes = [];
            var idx = this.graphics.indexOf(graphic);
            if (idx > -1) {
                this.graphics.splice(idx, 1);
            }

            this.trigger("graphic-remove", graphic);
        },

        setOpacity: function (opacity) {
            if (this.node)
                this.node.style.opacity = opacity;
        },

        show: function () {
            if (this.node)
                this.node.style.visibility = "visible";
            this.visible = true;
        },

        RemoveSelf: function () {
            if (this.node)
                this.node.parentNode.removeChild(this.node);
        },

        UpdateElement: function () {
            var currScale = this.map_.getScale();
            if (currScale != this.lastScale) {
                return;
                //this.RebuildElement();
            }
            if (!this.isVisibleAtScale(currScale)) {
                this.node.style.visibility = "hidden";
            }
            else {
                this.setVisibility(this.visible);
            }

            for (var i = 0; i < this.graphics.length; i++) {

                if (this.graphics[i].shapes.length <= 0)
                    continue;

                if (!this.graphics[i].symbol_)
                    continue;
                var graphic = this.graphics[i];
                var geometry = graphic.geometry;
                if (geometry instanceof sg.geometry.Point) {
                    var point = graphic.geometry;
                    var mapPt = this.map_.FromMapPoint(geometry.x, geometry.y);
                    var bbox = graphic.shapes[0].getBBox(true);

                    if (graphic.symbol_ instanceof sg.symbols.TextSymbol) {
                        var tstr = "t" +
                            (mapPt.X + graphic.symbol_.xoffset) + " " +
                            (mapPt.Y + (bbox.height / 2) + graphic.symbol_.yoffset) +
                            "r" +
                            graphic._angle;
                        graphic.shapes[0].transform(tstr);

                    }
                    else {
                        var tstr =
                            "t" +
                            (mapPt.X - (bbox.width / 2) + graphic.symbol_.xoffset) + " " +
                            (mapPt.Y - (bbox.height / 2) + graphic.symbol_.yoffset) +
                            "r" +
                            graphic._angle + " " +
                            (bbox.width / 2) + " " +
                            (bbox.height / 2);

                        graphic.shapes[0].transform(tstr);
                    }
                }
                else if (geometry instanceof sg.geometry.MultiPoint) {

                    for (var j = 0; j < geometry.parts.length; j++) {
                        var point = geometry.parts[j];
                        var mapPt = this.map_.FromMapPoint(point.x, point.y);
                        var bbox = graphic.shapes[0].shapes[j].getBBox(true);

                        if (graphic.symbol_ instanceof sg.symbols.TextSymbol) {
                            var tstr = "t" +
                            (mapPt.X + graphic.symbol.xoffset) + " " +
                            (mapPt.Y + (bbox.height / 2) + graphic.symbol_.yoffset) +
                            "r" +
                            graphic._angle;
                            graphic.shapes[0].shapes[j].transform(tstr);

                        }
                        else {
                            var tstr =
                            "t" +
                            (mapPt.X - (bbox.width / 2) + graphic.symbol_.xoffset) + " " +
                            (mapPt.Y - (bbox.height / 2) + graphic.symbol_.yoffset) +
                            "r" +
                            graphic._angle + " " +
                            (bbox.width / 2) + " " +
                            (bbox.height / 2);

                            graphic.shapes[0].shapes[j].transform(tstr);
                        }
                    }


                }
                else {
                    var fp = geometry.getFirstPoint_();
                    var mapPt = this.map_.FromMapPoint(fp.x, fp.y);
                    if (!this.graphics[i].t) {
                        var fvp = geometry.getFirstPoint_();
                        var vfp = this.map_.FromMapPoint(fvp.x, fvp.y);
                        this.graphics[i].t = { x: vfp.X, y: vfp.Y };
                    }
                    var tx = mapPt.X - this.graphics[i].t.x;
                    var ty = mapPt.Y - this.graphics[i].t.y;
                    graphic.shapes[0].transform("t" + tx + " " + ty);
                }
            }
        },

        RebuildElement: function () {
            //if (this.map_.getScale() == this.lastScale)
            //return;
            this.lastScale = this.map_.getScale();
            for (var i = 0; i < this.graphics.length; i++) {

                var graphic = this.graphics[i];
                var geometry = graphic.geometry;
                var symbol = graphic.symbol_;

                if (graphic.shapes.length <= 0)
                    continue;


                if (graphic.geometry.createPathStr) {
                    var pathStr = graphic.geometry.createPathStr(this.map_);
                    this.graphics[i].shapes[0].attr({ "path": pathStr });
                }

                if (this.graphics[i].shapes[0].patternId) {
                    var pattern = document.getElementById(this.graphics[i].shapes[0].patternId);
                    if (pattern) {
                        var extent = graphic.geometry.getExtent();
                        var leftTop = this.map_.FromMapPoint(extent.xmin, extent.ymax);
                        var p_x = leftTop.X;
                        var p_y = leftTop.Y;
                        if (typeof (symbol.xoffset) == "number") {
                            p_x += symbol.xoffset;
                        }

                        if (typeof (symbol.yoffset) == "number") {
                            p_y += symbol.yoffset;
                        }

                        pattern.setAttribute("x", p_x);
                        pattern.setAttribute("y", p_y);
                    }
                }
                if (geometry.getFirstPoint_) {
                    var fp = geometry.getFirstPoint_();
                    var vfp = this.map_.FromMapPoint(fp.x, fp.y);
                    this.graphics[i].t = { x: vfp.X, y: vfp.Y };
                    graphic.t = { x: vfp.X, y: vfp.Y };
                }
                if (this.renderer instanceof sg.renderers.ScaleDependentRenderer)
                    graphic.draw();
            }
        },

        Initialize: function (map) {
            this.map_ = map;
            var boxWidth = map.getClientWidth();
            var boxHeight = map.getClientHeight();
            var m_hObject = map.getHObject();
            this.surface = this.map_.gfxSurface_;
            this.surface_ = this.map_.gfxSurface_.group();
            if (this.map_.drawingGraphicsLayer)
                this.surface_.insertBefore(this.map_.drawingGraphicsLayer.surface_);
            this.node = this.surface_.element();

            this.redraw();

            for (var i = 0; i < this.graphics.length; i++) {
                bindEvent(this.graphics[i]);
            }
        },
        events: ["graphic-add", "graphic-remove", "graphic-clear", "click", "mouse-down", "mouse-move", "mouse-out", "mouse-move", "mouse-over", "dbl-click"]
    });

})();
