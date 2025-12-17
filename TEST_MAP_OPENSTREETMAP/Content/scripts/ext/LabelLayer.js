sg.LabelLayer = (function () {
    var ll = sg.GraphicsLayer.extend({
        initialize: function () {
            this.featureLayers = [];
            sg.GraphicsLayer.prototype.initialize.call(this);
        },

        Initialize: function (mapbase) {
            sg.GraphicsLayer.prototype.Initialize.call(this, mapbase);
        },

        featureLayers: null,

        getLabelPoints: function (geometry) {
            var labelPoints = [];

            if (geometry instanceof sg.geometry.Point) {
                labelPoints.push(new sg.geometry.Point(geometry.x, geometry.y));
            }
            else if (geometry instanceof sg.geometry.Polygon) {
                labelPoints.push(geometry.getCentroid());
            }
            else if (geometry instanceof sg.geometry.LineString) {
                var halfLength = geometry.getLength() / 2;
                var mLength = 0;
                var pidx = 0;
                console.log(halfLength);
                for (var i = 1; i < geometry.path.length; i++) {
                    var p1 = geometry.path[i - 1];
                    var p2 = geometry.path[i];
                    mLength += Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y));
                    if (mLength > halfLength) {
                        pidx = i - 1;
                        break;
                    }
                }
                labelPoints.push(new sg.geometry.Point(geometry.path[pidx].x, geometry.path[pidx].y));
            }
            else if (geometry instanceof sg.geometry.MultiPart) {
                for (var i = 0; i < geometry.parts.length; i++) {
                    var mPoints = this.getLabelPoints(geometry.parts[i]);
                    for (var j = 0; j < mPoints.length; j++) {
                        labelPoints.push(mPoints[j]);
                    }
                }
            }


            return labelPoints;
        },


        addFeatureLayer: function (featureLayer, renderer, textExpression, labelOptions) {

            var self = this;
            if (!(featureLayer instanceof sg.FeatureLayer))
                return;
            this.featureLayers.push(
            {
                featureLayer: featureLayer,
                renderer: renderer,
                textExpression: textExpression,
                labelOptions: labelOptions
            });

            sg.events.on(featureLayer, "update-end", function () {
                self.updateLabels(self);
            })
        },


        updateLabels: function () {
            this.clear();
            for (var i = 0; i < this.featureLayers.length; i++) {
                var mFl = this.featureLayers[i].featureLayer;
                var mRenderer = this.featureLayers[i].renderer || this.renderer;
                var mExpression = this.featureLayers[i].textExpression || "${GID}";
                for (var j = 0; j < mFl.graphics.length; j++) {
                    var mG = mFl.graphics[j];
                    var mPoints = this.getLabelPoints(mG.geometry);
                    for (var k = 0; k < mPoints.length; k++) {
                        var graphic = new sg.Graphic();

                        graphic.geometry = mPoints[k];
                        graphic.attributes = mG.attributes;


                        //graphic.geometry = new sg.geometry.Point(mPoints[k].x, mPoints[k].y);
                        //graphic.attributes = {};
                        //for (var name in mG.attributes) {
                        //  graphic.attributes[name] = mG.attributes[name];
                        //}

                        var template = this.templateReplace(graphic, mExpression);
                        if (mRenderer)
                            graphic.symbol = mRenderer.getSymbol(graphic);
                        if (graphic.symbol && graphic.symbol instanceof sg.symbols.TextSymbol)
                            graphic.symbol.setText(template);

                        this.add(graphic);
                    }
                }
            }
        }
    });
    return ll;
})();

