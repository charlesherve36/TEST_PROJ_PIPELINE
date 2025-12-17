(function () {


    var inRegion = function (x, y, left, top, right, bottom) {
        //console.log(x >= left && x <= right && y >= top && y <= bottom);
        return x >= left && x <= right && y >= top && y <= bottom;
    }

    var dot = function (u, v) {
        //#define dot(u,v)   ((u).x * (v).x + (u).y * (v).y + (u).z * (v).z)
        return (u).x * (v).x + (u).y * (v).y;
    };
    var norm = function (v) {
        //#define norm(v)     sqrt(dot(v,v))     // norm = length of  vector
        return Math.sqrt(dot(v, v))
    }
    var dist = function (u, v) {
        //#define d(u,v)      norm(u-v)          // distance = norm of difference
        return norm({
            x: u.x - v.x,
            y: u.y - v.y
        })
    }


    var distance = function (x1, x2, y1, y2) {
        return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    }


    var getNearestPoint = function (map, screenPt, geometry) {
        if (geometry instanceof sg.geometry.Point) {

            var gpt = map.FromMapPoint(geometry.x, geometry.y);
            return {
                distance: distance(screenPt.x, screenPt.y, gpt.X, gpt.Y),
                point: geometry
            }
        }
    }

    var getNearestEdge = function (map, screenPt, geometry) {
        if (geometry instanceof sg.geometry.Polygon) {
            var rings = geometry.rings;
            var minResult = null;
            for (var i = 0; i < rings.length; i++) {
                var ring = rings[i];
                var result = getNearestEdge(map, screenPt, ring);
                if (!minResult || result.distance < minResult.distance)
                    minResult = result;
            }
            return minResult;
        }
        else if (geometry instanceof sg.geometry.LineString) {
        }
        else if (geometry instanceof sg.geometry.LinearRing) {
        }
        else if (geometry instanceof sg.geometry.MultiPart) {
            var parts = geometry.parts;
            for (var i = 0; i < parts.length; i++) {

            }
        }
    }

    var getNearestVertex = function (map, screenPt, geoemtry) {
        if (geometry instanceof sg.geometry.LineString) {
        }
        else if (geometry instanceof sg.geometry.Polygon) {
        }
        else if (geometry instanceof sg.geometry.LinearRing) {
        }
        else if (geometry instanceof sg.geometry.MultiPart) {
            var parts = geometry.parts;

            var minResult = null;

            for (var i = 0; i < parts.length; i++) {

            }
        }
    }




    var PointToLineSegment = function (P, S) {

        //Vector v = S.P1 - S.P0;
        //Vector w = P - S.P0;

        var v = {
            x: S[1].x - S[0].x,
            y: S[1].y - S[0].y
        };

        var w = {
            x: P.x - S[0].x,
            y: P.y - S[0].y
        };


        //double c1 = dot(w,v);
        //if ( c1 <= 0 )
        //     return d(P, S.P0);

        var c1 = dot(w, v);
        if (c1 <= 0)
            return dist(P, S[0]);

        //double c2 = dot(v,v);
        //if ( c2 <= c1 )
        //     return d(P, S.P1);


        var c2 = dot(v, v);
        if (c2 <= c1)
            return dist(P, S[1]);

        //double b = c1 / c2;
        //Point Pb = S.P0 + b * v;
        //return d(P, Pb);

        var b = c1 / c2;
        var Pb = {
            x: S[0].x + b * v.x,
            y: S[0].y + b * v.y
        };

        //return dist(P, Pb);

        return {
            distance: dist(P, Pb),
            px: Pb.x,
            py: Pb.y
        };
    }

    sg.SnappingManager = sg.Class.extend({
        layerInfos: null,
        snapKey: 17,
        alwaysSnap: false,
        initialize: function (options) {
            if (!options)
                throw "SnappingManager options.map must be provided"
            this.map = options.map;
            this.alwaysSnap = options.alwaysSnap;
            this.snapKeys = {};
            var that = this;


            this.onKeyDown = function (evt) {
                that.snapKeys[evt.keyCode] = true;
            }
            this.onKeyUp = function (evt) {
                that.snapKeys[evt.keyCode] = false;
                if (snapGraphic)
                    snapGraphic.hide();
            }
            AttachEvent(document.body, "keydown", this.onKeyDown);
            AttachEvent(document.body, "keyup", this.onKeyUp);

            this.layerInfos = [];
            this.tolerance = typeof (options.tolerance) == "number" ? options.tolerance : 16;


            var snapGraphic = new sg.Graphic();
            var snapSymbol = (new sg.symbols.SimpleMarkerSymbol()).setSize(16);
            snapGraphic.setSymbol(snapSymbol);


            this.onMapMouseMove = function (e) {
                var offset = that.map.getCursorPosition(e);
                var pt = that.getSnappingPoint({
                    X: offset.X,
                    Y: offset.Y
                });

                if (pt) {
                    snapGraphic.show();
                    snapGraphic.setGeometry(pt);
                }
                else {
                    snapGraphic.hide();
                }
            }

            this.map.drawingGraphicsLayer.add(snapGraphic);
            AttachEvent(this.map.getContainer(), "mousemove", this.onMapMouseMove);
        },
        destroy: function () {
            if (this.map) {
                DetachEvent(this.map.getContainer(), "mousemove", this.onMapMouseMove);
                DetachEvent(document.body, "keydown", this.onKeyDown);
                DetachEvent(document.body, "keyup", this.onKeyUp);
            }
        },
        getSnappingPoint: function (screenPoint) {
            if (!this.alwaysSnap && !this.snapKeys[this.snapKey.toString()])
                return null;
            if (this.layerInfos.length <= 0)
                return null;
            var x, y;
            var minDistance = Infinity;
            var map = this.map;
            //var mPt = map.FromMapPoint(screenPoint.x, screenPoint.y);
            var mPt = screenPoint;

            for (var i = 0; i < this.layerInfos.length; i++) {
                var layer = this.layerInfos[i].layer;
                var snapToEdge = this.layerInfos[i].snapToEdge == false ? false : true;
                var snapToPoint = this.layerInfos[i].snapToPoint == false ? false : true;
                var snapToVertex = this.layerInfos[i].snapToVertex == false ? false : true;
                var gcs = layer.graphics;
                for (var k = 0; k < gcs.length; k++) {
                    var geom = gcs[k].geometry;
                    if (snapToPoint && geom instanceof sg.geometry.Point) {
                        var pt = map.FromMapPoint(geom.x, geom.y);
                        var distance = Math.sqrt((pt.X - mPt.X) * (pt.X - mPt.X) + (pt.Y - mPt.Y) * (pt.Y - mPt.Y));
                        if (distance < minDistance) {
                            x = pt.X;
                            y = pt.Y;
                            minDistance = distance;
                        }
                    }
                    else if (snapToPoint && geom instanceof sg.geometry.MultiPoint) {
                        for (var p = 0; p < geom.parts.length; p++) {
                            var pt = map.FromMapPoint(geom.parts[p].x, geom.parts[p].y);
                            var distance = Math.sqrt((pt.X - mPt.X) * (pt.X - mPt.X) + (pt.Y - mPt.Y) * (pt.Y - mPt.Y));
                            if (distance < minDistance) {
                                x = pt.X;
                                y = pt.Y;
                                minDistance = distance;
                            }
                        }
                    }
                    else if (snapToEdge && geom instanceof sg.geometry.LineString) {
                        var lt = map.FromMapPoint(geom.extent.xmin, geom.extent.ymax);
                        var rb = map.FromMapPoint(geom.extent.xmax, geom.extent.ymin);

                        if (!inRegion(screenPoint.X, screenPoint.Y, lt.X - this.tolerance, lt.Y - this.tolerance, rb.X + this.tolerance, rb.Y + this.tolerance)) {
                            continue;
                        }
                        for (var p = 0; p < geom.path.length - 1; p++) {
                            var pt = map.FromMapPoint(geom.path[p].x, geom.path[p].y);
                            var pt2 = map.FromMapPoint(geom.path[p + 1].x, geom.path[p + 1].y); //path[p + 1];

                            var result = PointToLineSegment({
                                x: mPt.X,
                                y: mPt.Y
                            }, [{
                                x: pt.X,
                                y: pt.Y
                            }, {
                                x: pt2.X,
                                y: pt2.Y
                            }]);

                            if (result.distance < minDistance) {
                                x = result.px;
                                y = result.py;
                                minDistance = result.distance;
                            }
                        }
                    }
                    else if (snapToEdge && geom instanceof sg.geometry.MultiLineString) {
                        var lt = map.FromMapPoint(geom.extent.xmin, geom.extent.ymax);
                        var rb = map.FromMapPoint(geom.extent.xmax, geom.extent.ymin);

                        if (!inRegion(screenPoint.X, screenPoint.Y, lt.X - this.tolerance, lt.Y - this.tolerance, rb.X + this.tolerance, rb.Y + this.tolerance)) {
                            continue;
                        }

                        for (var l = 0; l < geom.parts.length; l++) {

                            var part = geom.parts[l];

                            for (var p = 0; p < part.path.length - 1; p++) {
                                var pt = map.FromMapPoint(part.path[p].x, part.path[p].y);
                                var pt2 = map.FromMapPoint(part.path[p + 1].x, part.path[p + 1].y); //path[p + 1];

                                var result = PointToLineSegment({
                                    x: mPt.X,
                                    y: mPt.Y
                                }, [{
                                    x: pt.X,
                                    y: pt.Y
                                }, {
                                    x: pt2.X,
                                    y: pt2.Y
                                }]);

                                if (result.distance < minDistance) {
                                    x = result.px;
                                    y = result.py;
                                    minDistance = result.distance;
                                }
                            }
                        }
                    }
                    else if (snapToEdge && geom instanceof sg.geometry.Polygon) {

                        var lt = map.FromMapPoint(geom.extent.xmin, geom.extent.ymax);
                        var rb = map.FromMapPoint(geom.extent.xmax, geom.extent.ymin);

                        if (!inRegion(screenPoint.X, screenPoint.Y, lt.X - this.tolerance, lt.Y - this.tolerance, rb.X + this.tolerance, rb.Y + this.tolerance)) {
                            continue;
                        }
                        for (var r = 0; r < geom.rings.length; r++) {
                            var ring = geom.rings[r];
                            for (var l = 0; l < ring.path.length - 1; l++) {
                                var pt = map.FromMapPoint(ring.path[l].x, ring.path[l].y);
                                var pt2 = map.FromMapPoint(ring.path[l + 1].x, ring.path[l + 1].y);
                                var result = PointToLineSegment({
                                    x: mPt.X,
                                    y: mPt.Y
                                }, [{
                                    x: pt.X,
                                    y: pt.Y
                                }, {
                                    x: pt2.X,
                                    y: pt2.Y
                                }
                                    ]);
                                if (result.distance < minDistance) {
                                    x = result.px;
                                    y = result.py;
                                    minDistance = result.distance;
                                }
                            }
                        }
                    }
                    else if (snapToEdge && geom instanceof sg.geometry.MultiPolygon) {

                        var lt = map.FromMapPoint(geom.extent.xmin, geom.extent.ymax);
                        var rb = map.FromMapPoint(geom.extent.xmax, geom.extent.ymin);

                        if (!inRegion(screenPoint.X, screenPoint.Y, lt.X - this.tolerance, lt.Y - this.tolerance, rb.X + this.tolerance, rb.Y + this.tolerance)) {
                            continue;
                        }


                        for (var p = 0; p < geom.parts.length; p++) {
                            var part = geom.parts[p];
                            for (var r = 0; r < part.rings.length; r++) {
                                var ring = part.rings[r];
                                for (var l = 0; l < ring.path.length - 1; l++) {
                                    var pt = map.FromMapPoint(ring.path[l].x, ring.path[l].y);
                                    var pt2 = map.FromMapPoint(ring.path[l + 1].x, ring.path[l + 1].y);
                                    var result = PointToLineSegment({
                                        x: mPt.X,
                                        y: mPt.Y
                                    }, [{
                                        x: pt.X,
                                        y: pt.Y
                                    }, {
                                        x: pt2.X,
                                        y: pt2.Y
                                    }
                                    ]);
                                    if (result.distance < minDistance) {
                                        x = result.px;
                                        y = result.py;
                                        minDistance = result.distance;
                                    }
                                }
                            }
                        }
                    }
                }
            }

            var rpt = map.ToMapPoint(x, y);
            if (minDistance > this.tolerance)
                return null;
            else {
                return new sg.geometry.Point(rpt.X, rpt.Y);
            }

        },
        setLayerInfos: function (layerInfos) {
            this.layerInfos = layerInfos;
        }
    })
})();