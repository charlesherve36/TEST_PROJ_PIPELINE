(function () {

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

    sg.tasks = {};
    var tasks = sg.tasks;

    tasks.FeatureSet = sg.Class.extend({
        initialize: function () {
            this.features = [];
        },
        features: null,
        geometryType: null

    });

    tasks.Query = sg.Class.extend({
        where: null,
        text: null,
        geometry: null
    });

    tasks.QueryTask = sg.Class.extend({
        url: null,
        layer: null,
        initialize: function (url, layer, options) {
            this.url = url;
            this.layer = layer;
        },
        execute: function (parameters, callback, errBack) {
            var that = this;
            var url = this.url + "/Query?layer=" + this.layer;
            if (parameters.where) {
                url += "&expr=" + encodeURIComponent(parameters.where);
            }
            if (parameters.text) {
                url += "&expr=" + encodeURIComponent("LIKE \"%" + parameters.text + "%\"");
            }
            if (parameters.geometry) {
                url += "&geom=" + encodeURIComponent(parameters.geometry.toWkt());
            }
            var self = this;
            var ajax = new AjaxAgent(url + "&rnd=" + parseInt(Math.random() * 99999), false, false);
            ajax.SendRequest('', function (xmlhttp) {
                var r = xmlhttp.responseXML;
                var features = r.documentElement.getElementsByTagName("Feature");

                if (!features || !features.length) {
                    if (errBack)
                        errBack.call(that, new Error("No feature found"));
                    that.trigger("error");
                    return;
                }

                var featureSet = new tasks.FeatureSet();
                for (var i = 0; i < features.length; i++) {
                    var feature = features[i];
                    var geometry = feature.getElementsByTagName("Geometry");
                    var value = feature.getElementsByTagName("Values")[0];
                    var wkt = "";
                    for (var cn = 0; cn < geometry[0].childNodes.length; cn++) {
                        wkt += geometry[0].childNodes[cn].nodeValue;
                    }
                    var result = sg.geometry.Geometry.fromWKT(wkt);
                    var g = new sg.Graphic();
                    g.geometry = result.geometry;
                    fillAttributes(g, value);
                    featureSet.features.push(g);
                }
                if (callback)
                    callback.call(that, featureSet);
                that.trigger("complete", featureSet);
            }, null);
        },
        events: ["complete", "error"]
    });
})();
