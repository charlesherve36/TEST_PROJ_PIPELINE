(function()
{
	var mUtil = sg.geometry.webMercatorUtils;
	var CSVStringReader = function(input, opts)
	{
		var idx = 0;
		var mode = 0;
		var row = 0;
		var col = 0;
		
		this.output = function(sidx, eidx, ch)
		{
			var value = input.slice(sidx, eidx);
			if (opts.onRead)
			{
				opts.onRead.call(null, {row:row, col:col, value:value, status:ch == "," ? "endValue" : "endLine"});
			}
		};
		this.readValue = function()
		{
			var mode = "q0";
			var startIdx, endIdx;
			var mRow, mCol;
			if (idx >= input.length)
				return false;
			startIdx = idx;
			while (idx < input.length)
			{
				var c = input[idx];
				if (mode == "q0")
				{
					if (c == "," || c == "\n")
					{
						if (!sg.isNumber(endIdx))
							endIdx = idx;
						this.output(startIdx, endIdx, c);
						if (c == ",")
							col++;
						else if (c == "\n")
						{
							row++;
							col = 0;
						}
						idx++;
						break;
					}
					else if (c == '"')
					{
						if (input[idx + 1] == '"')
						{
							mode = "q2";
							idx++;
							startIdx += 2;
						}
						else
						{
							mode = "q1";
							startIdx++;
						}
					}
				}
				else if (mode == "q1" && input.slice(idx, idx + 1) == '"')
				{
					endIdx = idx;
					mode = "q0";
				}
				else if (mode == "q2" && input.slice(idx, idx + 2) == '""')
				{
					endIdx = idx;
					idx += 1;
					mode = "q0";
				}
				idx++;
			}
			return true;
		};
		
	};
	sg.layers.CSVLayer = sg.layers.GraphicsLayer.extend(
	{
		url: null,
		initialize: function(url, options)
		{
			sg.layers.GraphicsLayer.prototype.initialize.call(this);
			this.url = url;
			this.latFields = ["lat", "latitude", "y", "ycenter", "latitude83", "latdecdeg", "POINT-Y"];
			this.lonFields = ["lon", "lng", "long", "longitude", "x", "xcenter", "longitude83", "longdecdeg", "POINT-X"];
			
			if (options)
			{
				if (sg.isString(options.latitudeFieldName))
					this.latFields.unshift(options.latitudeFieldName);
				if (sg.isString(options.longitudeFieldName))
					this.lonFields.unshift(options.longitudeFieldName);
				if (options.outSR instanceof sg.SpatialReference)
					this.outSR = options.outSR;
				this.setOpacity(options.opacity);
				this.putVisible(options.visible);
			}
		},
		loadCSV: function()
		{
			var that = this;
			sg.request.get(this.url, 
			{
				complete: sg.wrap(this, this.parseCSV),
				error: function()
				{
					if (!sg.settings.proxy)
						return;
					var proxyurl = sg.settings.proxy + "?url=" + encodeURIComponent(that.url);
					sg.request.get(proxyurl, {complete: sg.wrap(that, that.parseCSV)});
				}
			});
		},
		parseCSV: function(e)
		{
			var that = this;
			var fields = [];
			var xIdx = 0;
			var yIdx = 0;
			var attr = {};
			var x = 0;
			var y = 0;
			
			var reader = new CSVStringReader(e.responseText, 
			{
				onRead: function(e)
				{
					if (e.row == 0)
					{
						fields.push(e.value);
						
						if (that.lonFields.indexOf(e.value) >= 0)
							xIdx = e.col;
						else if (that.latFields.indexOf(e.value) >= 0)
							yIdx = e.col;
					}
					else if (e.status == "endLine")
					{
						attr[fields[e.col]] = e.value;
						var pt = new sg.geometry.Point(x, y);
						var tpt;
						if (that.outSR && that.outSR.wkid == 3857)
							tpt = sg.geometry.webMercatorUtils.geographicToWebMercator(pt);
						else
							tpt = pt;
						
						var g = new sg.Graphic(tpt);
						g.attributes = attr;
						that.add(g);
						attr = {};
					}
					else
					{
						if (e.col == xIdx)
							x = parseFloat(e.value);
						if (e.col == yIdx)
							y = parseFloat(e.value);
						attr[fields[e.col]] = e.value;
					}
				}
			});
			while(1)
			{
				if (!reader.readValue())
					break;
			}
		},
		Initialize: function(map)
		{
			sg.GraphicsLayer.prototype.Initialize.apply(this, arguments);
			this.loadCSV();
		}
	});
	var c_ = sg.layers.CSVLayer;
})();