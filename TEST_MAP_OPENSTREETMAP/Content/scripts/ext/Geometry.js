sg.geometry = sg.geometry || (function () {

    var geom = {};
    var trimParens = /^\s*\(?(.*?)\)?\s*$/;
    var spaces = /\s+/;
    var commaSplit = /\s*,\s*/;
    var parentSplit = /\)\s*,\s*\(/;
    var doubleParenComma = /\)\s*\)\s*,\s*\(\s*\(/;
    var typeStr = /^\s*(\w+)\s*\(\s*(.*)\s*\)\s*$/;

    var trim = function (str) {
        return str.replace(/^\s+|\s+$/gm, '');
    }

    var parseLineString = function (lineStrStr) {
        //var path = [];

        var lineStr = new sg.geometry.LineString();

        var ptsStr = lineStrStr.split(commaSplit);

        for (var i = 0; i < ptsStr.length; i++) {
            var pt = [];
            var xyStr = ptsStr[i].split(spaces);
            //pt.push(parseFloat(xyStr[0]));
            //pt.push(parseFloat(xyStr[1]));
            //path.push(pt);
            lineStr.path.push(new sg.geometry.Point(parseFloat(xyStr[0]), parseFloat(xyStr[1])));
        }
        lineStr.update();
        return lineStr;
    }

    var parsePolygon = function (polyStr) {
        //var rings = [];


        var polygon = new sg.geometry.Polygon();
        var ringsStr = trimParens.exec(polyStr)[1].split(parentSplit);
        for (var r = 0; r < ringsStr.length; r++) {
            //var ring = [];
            var ring = new sg.geometry.LinearRing();
            var ptsStr = ringsStr[r].split(commaSplit);

            for (var i = 0; i < ptsStr.length; i++) {
                var pt = [];
                var xyStr = ptsStr[i].split(spaces);
                //pt.push(parseFloat(xyStr[0]));
                //pt.push(parseFloat(xyStr[1]));
                //ring.push(pt);

                ring.path.push(new sg.geometry.Point(parseFloat(xyStr[0]), parseFloat(xyStr[1])));
            }
            polygon.rings.push(ring);
        }
        polygon.update();

        return polygon;
    }

    geom.Geometry = sg.Class.extend({
        type: null,
        extent: null,
        getExtent: function () {
            return this.extent;
        },
        statics: {
            fromWKT: function (wkt) {
                var geoms = [];
                var result = typeStr.exec(wkt);
                if (!result || result.length <= 0)
                    throw "Invalid WKT : " + wkt;
                var prefix = result[1].toUpperCase();
                var content = result[2];
                if (prefix == "POINT") {
                    var pt = [];
                    var xyStr = content.split(spaces);
                    //pt.push(parseFloat(xyStr[0]));
                    //pt.push(parseFloat(xyStr[1]));
                    return { 'type': 'POINT', 'geometry': new sg.geometry.Point(parseFloat(xyStr[0]), parseFloat(xyStr[1])) };
                }
                else if (prefix == "LINESTRING") {
                    var path = parseLineString(content);
                    if (path) {
                        return { 'type': 'LINESTRING', 'geometry': path };
                    }
                }
                else if (prefix == "POLYGON") {
                    var poly = parsePolygon(content);
                    if (poly)
                        return { 'type': 'POLYGON', 'geometry': poly };
                }
                else if (prefix == "MULTIPOINT") {
                    //var points = [];
                    var multiPt = new sg.geometry.MultiPoint();
                    var pointsStr = content.split(commaSplit);
                    for (var i = 0; i < pointsStr.length; i++) {
                        var pt = [];
                        var xyStr = trimParens.exec(pointsStr[i])[1].split(spaces);
                        //pt.push(parseFloat(xyStr[0]));
                        //pt.push(parseFloat(xyStr[1]));
                        //points.push(pt);
                        multiPt.parts.push(new sg.geometry.Point(parseFloat(xyStr[0]), parseFloat(xyStr[1])))
                    }
                    multiPt.update();
                    return { 'type': 'MULTIPOINT', 'geometry': multiPt };
                }
                else if (prefix == "MULTILINESTRING") {
                    //var paths = [];

                    var multiLineStr = new sg.geometry.MultiLineString();
                    var pathsStr = trimParens.exec(content)[1].split(parentSplit);
                    for (var p = 0; p < pathsStr.length; p++) {
                        var path = parseLineString(pathsStr[p]);
                        if (path)
                            multiLineStr.parts.push(path);
                    }
                    multiLineStr.update();
                    return { 'type': 'MULTILINESTRING', 'geometry': multiLineStr };
                }
                else if (prefix == "MULTIPOLYGON") {
                    //var polys = [];

                    var multiPolygon = new sg.geometry.MultiPolygon();

                    var polysStr = trimParens.exec(content)[1].split(doubleParenComma);
                    for (var pi = 0; pi < polysStr.length; pi++) {
                        var poly = parsePolygon(polysStr[pi]);
                        if (poly)
                            multiPolygon.parts.push(poly);
                    }
                    multiPolygon.update();
                    return { 'type': 'MULTIPOLYGON', 'geometry': multiPolygon };
                    //return {}
                }
                else if (prefix == "GEOMETRYCOLLECTION") {
                    return null;
                }
                else {
                    throw "Unknown WKT geometry type : " + prefix;
                }
            },
            toWkt: function (geom) {
                if (geom.toWkt)
                    return geom.toWkt();
            }
        }
    });

    geom.Polygon = geom.Geometry.extend({
        initialize: function (coordinates) {
            this.type = "polygon";
            this.rings = [];
        },
        area: 0,
        rings: null,
        addRing: function (ring) {
            this.rings.push(ring);
            this.update();
        },
        update: function () {
            var area = 0;
            for (var r = 0; r < this.rings.length; r++) {
                var ring = this.rings[r];
                var t = 0;
                var j = ring.path.length - 1;
                for (var p = 0; p < ring.path.length; p++) {
                    var pt = ring.path[p];
                    var pt2 = ring.path[j];
                    t += (pt2.x + pt.x) * (pt2.y - pt.y);
                    j = p;
                }
                area += t / 2;
            }
            this.area = area;

            var xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
            for (var r = 0; r < this.rings.length; r++) {
                var fRing = this.rings[r];
                for (var p = 0; p < fRing.path.length; p++) {
                    var pt = fRing.path[p];
                    xmin = Math.min(pt.x, xmin);
                    xmax = Math.max(pt.x, xmax);
                    ymin = Math.min(pt.y, ymin);
                    ymax = Math.max(pt.y, ymax);
                }
            }

            this.extent = new sg.geometry.Extent(xmin, ymin, xmax, ymax);
        },
        getArea: function () {
            return this.area;
        },
        contains: function (pt) {
            var result = false;
            for (var r = 0; r < this.rings.length; r++) {
                var poly = this.rings[r];
                for (var c = false, i = -1, l = poly.path.length, j = l - 1; ++i < l; j = i)
                    ((poly.path[i].y <= pt.y
                    && pt.y < poly.path[j].y) || (poly.path[j].y <= pt.y
                    && pt.y < poly.path[i].y))
                    && (pt.x < (poly.path[j].x - poly.path[i].x) * (pt.y - poly.path[i].y) / (poly.path[j].y - poly.path[i].y) + poly.path[i].x)
                    && (c = !c);
                if (this.isClockwise(poly))
                    result = result | c;
                else
                    result = result & !c;
            }
            return result;
        },
        isClockwise: function (ring) {
            var t = 0;
            var j = ring.length - 1;
            for (var p = 0; p < ring.path.length; p++) {
                var pt = ring.path[p];
                var pt2 = ring.path[j];
                t += (pt2.x + pt.x) * (pt2.y - pt.y);
                j = p;
            }
            return t >= 0;
        },
        getExtent: function () {
            return this.extent;
        },

        getCentroid: function () {
            if (!this.rings)
                return;
            var ring = this.rings[0];
            var x = 0;
            var y = 0;
            for (var r = 0; r < ring.path.length - 1; r++) {
                var p = ring.path[r + 1];
                var np = ring.path[r];
                x += (p.x + np.x) * (p.x * np.y - np.x * p.y);
                y += (p.y + np.y) * (p.x * np.y - np.x * p.y);
            }
            var cx = x / (this.getArea() * 6);
            var cy = y / (this.getArea() * 6);
            return new sg.geometry.Point(cx, cy);
        },
        createPathStr: function (map) {
            var pathStr = "";
            for (var r = 0; r < this.rings.length; r++) {
                var fp = map.FromMapPoint(this.rings[r].path[0].x, this.rings[r].path[0].y);
                pathStr += " M " + fp.X + " " + fp.Y;
                for (var p = this.rings[r].path.length - 1; p > -1; p--) {
                    var mapPt = map.FromMapPoint(this.rings[r].path[p].x, this.rings[r].path[p].y);
                    pathStr += "L" + mapPt.X + " " + mapPt.Y;
                }
                pathStr += " Z ";
            }
            return pathStr;
        },
        getFirstPoint_: function () {
            return this.rings[0].path[0];
        },
        toWkt: function () {
            var wkt = "POLYGON(";

            for (var i = 0; i < this.rings.length; i++) {
                wkt += "(";
                for (var j = 0; j < this.rings[i].path.length; j++) {
                    wkt += this.rings[i].path[j].x + " " + this.rings[i].path[j].y + ","
                }

                if (wkt[wkt.length - 1] == ",")
                    wkt = wkt.substring(0, wkt.length - 1);
                wkt += "),"
            }
            if (wkt[wkt.length - 1] == ",")
                wkt = wkt.substring(0, wkt.length - 1);
            wkt += ")"
            return wkt;
        }
    });


    geom.MultiPart = geom.Geometry.extend({
        parts: null,
        initialize: function () {
            this.parts = [];
        },
        addPart: function (part) {
            this.parts.push(part);
            this.update();
        },
        update: function (updatePart) {
            if (updatePart) {
                for (var i = 0; i < this.parts.length; i++) {
                    if (this.parts[i].update)
                        this.parts[i].update();
                }
            }
            var minx = Infinity;
            var miny = Infinity;
            var maxx = -Infinity;
            var maxy = -Infinity;
            for (var i = 0; i < this.parts.length; i++) {
                var partExt = this.parts[i].getExtent();
                minx = Math.min(minx, partExt.xmin);
                miny = Math.min(miny, partExt.ymin);
                maxx = Math.max(maxx, partExt.xmax);
                maxy = Math.max(maxy, partExt.ymax);
            }
            this.extent = new sg.geometry.Extent(minx, miny, maxx, maxy);
        }
    });

    geom.MultiPolygon = geom.MultiPart.extend({
        initialize: function () {
            sg.geometry.MultiPart.prototype.initialize.call(this);
            this.type = "multipolygon";
        },
        createPathStr: function (map) {
            var pathStr = "";
            for (var k = 0; k < this.parts.length; k++) {
                var part = this.parts[k];
                for (var r = 0; r < part.rings.length; r++) {
                    var fp = map.FromMapPoint(part.rings[r].path[0].x, part.rings[r].path[0].y);
                    pathStr += " M " + fp.X + " " + fp.Y;
                    for (var p = part.rings[r].path.length - 1; p > -1; p--) {
                        var mapPt = map.FromMapPoint(part.rings[r].path[p].x, part.rings[r].path[p].y);
                        pathStr += "L" + mapPt.X + " " + mapPt.Y;
                    }
                    pathStr += " Z ";
                }
            }
            return pathStr;
        },
        getFirstPoint_: function () {
            return this.parts[0].rings[0].path[0];
        },
        toWkt: function () {
            var wkt = "MULTIPOLYGON(";
            for (var k = 0; k < this.parts.length; k++) {
                wkt += "(";
                for (var i = 0; i < this.parts[k].rings.length; i++) {
                    wkt += "(";
                    for (var j = 0; j < this.parts[k].rings[i].path.length; j++) {
                        wkt += this.parts[k].rings[i].path[j].x + " " + this.parts[k].rings[i].path[j].y + ","
                    }
                    if (wkt[wkt.length - 1] == ",")
                        wkt = wkt.substring(0, wkt.length - 1);
                    wkt += "),"
                }
                if (wkt[wkt.length - 1] == ",")
                    wkt = wkt.substring(0, wkt.length - 1);
                wkt += "),"
            }
            if (wkt[wkt.length - 1] == ",")
                wkt = wkt.substring(0, wkt.length - 1);
            wkt += ")"
            return wkt;
        }
    });

    geom.MultiLineString = geom.MultiPart.extend({
        initilize: function () {
            sg.geometry.MultiPart.prototype.initialize.call(this);
            this.type = "multilinestring";
        },
        createPathStr: function (map) {
            var pathStr = "";
            for (var j = 0; j < this.parts.length; j++) {
                var part = this.parts[j];
                var fp = map.FromMapPoint(part.path[0].x, part.path[0].y);
                pathStr += "M" + fp.X + " " + fp.Y;
                for (var p = 1; p < part.path.length; p++) {
                    var mapPt = map.FromMapPoint(part.path[p].x, part.path[p].y);
                    pathStr += "L" + mapPt.X + " " + mapPt.Y;
                }
            }
            return pathStr;
        },
        getFirstPoint_: function () {
            return this.parts[0].path[0];

        },
        toWkt: function () {
            var wkt = "MULTILINESTRING("
            for (var j = 0; j < this.parts.length; j++) {
                wkt += "(";
                for (var i = 0; i < this.parts[j].path.length; i++) {
                    wkt += this.parts[j].path[i].x + " " + this.parts[j].path[i].y + ",";
                }
                if (wkt[wkt.length - 1] == ",")
                    wkt = wkt.substring(0, wkt.length - 1);
                wkt += "),";
            }

            if (wkt[wkt.length - 1] == ",")
                wkt = wkt.substring(0, wkt.length - 1);
            wkt += ")";
            return wkt;
        }
    });

    geom.MultiPoint = geom.MultiPart.extend({
        initilize: function () {
            sg.geometry.MultiPart.prototype.initialize.call(this);
            this.type = "multipoint";
        },
        toWkt: function () {
            var wkt = "MULTIPOINT(";
            for (var i = 0; i < this.parts.length; i++) {
                wkt += this.parts[i].x + " " + this.parts[i].y + ",";
            }
            if (wkt[wkt.length - 1] == ",")
                wkt = wkt.substring(0, wkt.length - 1);
            wkt += ")";
            return wkt;
        }
    });



    geom.Circle = geom.Polygon.extend({
        initialize: function (center, options) {
            this.type = "circle";
            this.rings = [];
            this.center = center;
            if (options) {
                if (typeof (options.radius) == "number")
                    this.radius = options.radius;
                if (typeof (options.numberOfPoints) == "number")
                    this.numberOfPoints = options.numberOfPoints;
            }
            this.updateCircle_();
            this.update();
        },
        updateCircle_: function () {
            this.rings[0] = new sg.geometry.LinearRing();
            var nop = this.numberOfPoints + 2;
            var cx = this.center.x;
            var cy = this.center.y;
            var da = 360 / this.numberOfPoints;
            while (--nop) {
                //var pt = new sg.geometry.Point();
                var rad = (da * nop) / 180 * Math.PI;
                var px = cx + this.radius * Math.cos(rad);
                var py = cy + this.radius * Math.sin(rad);
                this.rings[0].path.push(new sg.geometry.Point(px, py));
            }
        },

        radius: 1000,
        numberOfPoints: 60
    });


    geom.Envelope = geom.Geometry.extend({
        initialize: function (x, y) {
            this.type = "envelope"
        }
    });

    geom.LineString = geom.Geometry.extend({
        path: null,
        length: 0,
        initialize: function () {
            this.type = "linestring"
            this.path = [];
        },
        setPath: function (path) {
            this.path = path;
            this.update();
        },
        addPoint: function (pt) {
            this.path.push(pt);
            this.update();
        },
        update: function () {
            var xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
            var path = this.path;
            for (var p = 0; p < path.length; p++) {
                var pt = path[p];
                xmin = Math.min(pt.x, xmin);
                xmax = Math.max(pt.x, xmax);
                ymin = Math.min(pt.y, ymin);
                ymax = Math.max(pt.y, ymax);
            }
            this.extent = new sg.geometry.Extent(xmin, ymin, xmax, ymax);
            var length = 0;
            for (var i = 1; i < this.path.length; i++) {
                var p1 = this.path[i - 1];
                var p2 = this.path[i];
                length += Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
            }
            this.length = length;
        },



        createPathStr: function (map) {
            var fp = map.FromMapPoint(this.path[0].x, this.path[0].y);
            var rStr = "M" + fp.X + " " + fp.Y;
            for (var p = 1; p < this.path.length; p++) {
                var mapPt = map.FromMapPoint(this.path[p].x, this.path[p].y);
                rStr += "L" + mapPt.X + " " + mapPt.Y;
            }
            return rStr;
        },
        getFirstPoint_: function () {
            return this.path[0];
        },
        getLength: function () {
            return length;
        },

        toWkt: function () {
            var wkt = "LINESTRING("

            for (var i = 0; i < this.path.length; i++) {
                wkt += this.path[i].x + " " + this.path[i].y + ",";
            }

            if (wkt[wkt.length - 1] == ",")
                wkt = wkt.substring(0, wkt.length - 1);
            wkt += ")";
            return wkt;
        }
    });


    geom.LinearRing = geom.LineString.extend({
        initialize: function () {
            geom.LineString.prototype.initialize.call(this);
            this.type = "linearring";
        }
    });

    geom.Point = geom.Geometry.extend({
        initialize: function (x, y) {
            this.type = "point"
            this.x = x ? x : 0;
            this.y = y ? y : 0;
        },
        x: null,
        y: null,
        setX: function (x) {
            this.x = x;
            return this;
        },
        setY: function (y) {
            this.y = y;
            return this;
        },
        update: function (x, y) {
            this.x = x;
            this.y = y;
        },
        getFirstPoint_: function () {
            return this;
        },
        toWkt: function () {
            return "POINT(" + this.x + " " + this.y + ")";
        },
        getExtent: function () {
            return new sg.geometry.Extent(this.x, this.y, this.x, this.y);
        }
    });

    geom.Extent = geom.Geometry.extend({
        initialize: function (xmin, ymin, xmax, ymax) {
            this.xmin = xmin;
            this.ymin = ymin;
            this.xmax = xmax;
            this.ymax = ymax;
        },
        xmin: null,
        ymin: null,
        xmax: null,
        ymax: null,
        getCenter: function () {
            return new sg.geometry.Point((this.xmax - this.xmin) / 2, (this.ymax - this.ymin) / 2);
        },
        getWidth: function () {
            return Math.abs(this.xmax - this.xmin);
        },
        getHeight: function () {
            return Math.abs(this.ymax - this.ymin);
        },
        contains: function (geometry) {
            if (!geometry.getExtent)
                return false;
            var extent = geometry.getExtent();
            return extent.xmin > this.xmin && extent.ymin > this.ymin && extent.xmax < this.xmax && extent.ymax < this.ymax;
        },
        getFirstPoint_: function () {
            return new sg.geometry.Point(this.minx, this.maxy);
        },
        createPathStr: function (map) {
            var lt = map.FromMapPoint(this.xmin, this.ymax);
            var rb = map.FromMapPoint(this.xmax, this.ymin);
            var str = "M" + lt.X + " " + lt.Y;
            str += "L" + rb.X + " " + lt.Y;
            str += "L" + rb.X + " " + rb.Y;
            str += "L" + lt.X + " " + rb.Y;
            str += "L" + lt.X + " " + lt.Y;
            str += "Z";
            return str;
        },
        toWkt: function () {
            return "POLYGON((" +
                        this.xmin + " " + this.ymax + "," +
                        this.xmax + " " + this.ymax + "," +
                        this.xmax + " " + this.ymin + "," +
                        this.xmin + " " + this.ymin + "," +
                        this.xmin + " " + this.ymax +
                        "))";
        }
    });

    geom.webMercatorUtils = {};

    geom.webMercatorUtils.geographicToWebMercator = function (geometry) {

    };

    geom.webMercatorUtils.lngLatToXY = function (long, lat, isLinear) {
        var x = long * 20037508.34 / 180;
        var y = Math.log(Math.tan((90 + lat) * Math.PI / 360)) / (Math.PI / 180);
        y = y * 20037508.34 / 180;
        return { x: x, y: y };
    };

    geom.webMercatorUtils.webMercatorToGeographic = function (geometry) {

    };

    geom.webMercatorUtils.xyToLngLat = function (x, y) {
        var lon = (x / 20037508.34) * 180;
        var lat = (y / 20037508.34) * 180;
        lat = 180 / Math.PI * (2 * Math.atan(Math.exp(lat * Math.PI / 180)) - Math.PI / 2);
        return { lon: lon, lat: lat };
    };

    return geom;
} ())
