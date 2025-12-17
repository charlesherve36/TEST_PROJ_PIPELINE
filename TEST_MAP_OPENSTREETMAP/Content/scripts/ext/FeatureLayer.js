sg.FeatureLayer = (function () {

    var fillAttributes = function (g, value) {
        var fields = value.childNodes;
        for (var f = 0; f < fields.length; f++) {
            var field = fields[f];
            if (field.nodeType != 1)
                continue;
            var fieldName = field.nodeName;

            var value = "";

            for (var cn = 0; cn < field.childNodes.length; cn++) {
                value += field.childNodes[cn].nodeValue;
            }

            g.attributes[fieldName] = field.childNodes[0] ? field.childNodes[0].nodeValue : "";
        }
    }

    var fromJSON = function (obj) {
        var gs = [];
        for (var g = 0; g < obj.geometries.length; g++) {
            var result = sg.geometry.Geometry.fromWKT(obj.geometries[g]);
            gs.push(result.geometry);
        }
        return gs;
    }

    var fl = sg.GraphicsLayer.extend({
        initialize: function (url_or_obj, options) {
            sg.GraphicsLayer.prototype.initialize.call(this);

            if (url_or_obj && typeof (url_or_obj) == "string") {
                this.url = url_or_obj;
            }
            else if (typeof (url_or_obj) == "object") {
                this.featureCollectionObject = url_or_obj;

                var symbol;

                if (url_or_obj.geometryType == "SGO_GT_Polygon") {
                    symbol = new sg.symbols.SimpleFillSymbol();
                }
                else if (url_or_obj.geometryType == "SGO_GT_LineString") {
                    symbol = new sg.symbols.SimpleLineSymbol(sg.symbols.SimpleMarkerSymbol.STYLE_SOLID, new sg.Color(255, 0, 0, 0.5), 4);
                }
                else if (url_or_obj.geometryType == "SGO_GT_Point") {
                    symbol = new sg.symbols.SimpleMarkerSymbol(sg.symbols.SimpleMarkerSymbol.STYLE_SQUARE, 8, null, new sg.Color(0, 255, 0, 0.8));
                }

                var sr = new sg.renderers.SimpleRenderer(symbol);
                this.renderer = sr;
            }
            if (options) {
                if (typeof (options.name) == "string")
                    this.name = options.name;
                if (options.mode)
                    this.mode = options.mode;
            }
        },

        Initialize: function (mapbase) {
            sg.GraphicsLayer.prototype.Initialize.call(this, mapbase);

            if (this.url && typeof (this.url) == "string") {
                this.getFeature();
            }

            else if (typeof (this.featureCollectionObject) == "object") {
                var gs = fromJSON(this.featureCollectionObject);
                for (var g = 0; g < gs.length; g++) {
                    this.add(gs[g]);
                }
            }
        },

        selectFeatures: function (query, callback, failBack) {
            var queryTask = new sg.tasks.QueryTask(this.url, this.name);
            queryTask.execute(query, function (featureSet) {
                if (callback)
                    callback.call(this, { features: featureSet.features });
            });
        },

        getFeature: function () {
            var self = this;
            var queryTask = new sg.tasks.QueryTask(this.url, this.name);
            var query = new sg.tasks.Query();
            query.where = "1=1";

            queryTask.execute(query, function (featureSet) {
                for (var i = 0; i < featureSet.features.length; i++) {
                    self.add(featureSet.features[i]);
                }
            });
        },

        getFeatureInExtent: function (extent) {
            var self = this;
            var queryTask = new sg.tasks.QueryTask(this.url, this.name);
            var query = new sg.tasks.Query();
            //query.where = "1=1";
            query.geometry = extent;
            queryTask.execute(query, function (featureSet) {
                for (var i = 0; i < featureSet.features.length; i++) {
                    self.add(featureSet.features[i]);
                }
                sg.GraphicsLayer.prototype.RebuildElement.call(self);
                self.trigger("update-end");
            });
        },
        mode: null,
        RebuildElement: function () {
            this.trigger("update-start");
            if (this.mode == sg.FeatureLayer.MODE_ONDEMAND) {
                this.clear();
                var clientWidth = this.map_.getClientWidth();
                var clientHeight = this.map_.getClientHeight();
                var lt = this.map_.ToMapPoint(0, 0);
                var rb = this.map_.ToMapPoint(clientWidth, clientHeight);
                var extent = new sg.geometry.Extent(lt.X, rb.Y, rb.X, lt.Y);
                this.getFeatureInExtent(extent);
            }
            else {
                sg.GraphicsLayer.prototype.RebuildElement.call(this);
                this.trigger("update-end");
            }
        },
        statics: {
            "MODE_ONDEMAND": "MODE_ONDEMAND",
            "MODE_SNAPSHOT": "MODE_SNAPSHOT"
        },
        events: ["update-start", "update-end"],
        url: "",
        layerName: ""
    });
    return fl;
})();

