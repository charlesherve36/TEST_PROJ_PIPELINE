(function ()
{
	var defaultColCount = 3;
	var toggleClass = function (node, className)
	{
		var currClass = node.getAttribute("class");
		currClass = currClass.replace(" normal", "").replace(" selected", " ");
		currClass += " " + className;
		node.setAttribute("class", currClass);
	};
	var addClass = function (node, className)
	{
		var currClass = node.getAttribute("class");
		currClass = currClass.replace(className, "");
		currClass += " " + className;
		node.setAttribute("class", currClass);
		var currClass = node.getAttribute("className");
		currClass = currClass.replace(className, "");
		currClass += " " + className;
		node.setAttribute("className", currClass);
	};
	var createLegendItem = function (label, src)
	{
		var legendContent = document.createElement("div");
		sg.addClass(legendContent, "legend-item");
		legendContent.title = label;
		var img = document.createElement("img");
		sg.addClass(img, "legend-image");
		img.src = src;
		legendContent.appendChild(img);
		if (label)
		{
			var legendLabel = document.createElement("div");
			sg.addClass(legendLabel, "legend-label");
			legendLabel.innerHTML = label;
			legendContent.appendChild(legendLabel);
		}
		var tooltip = document.createElement("div");
		tooltip.innerHTML = label;
		sg.addClass(tooltip, "sgTooltip");
		AttachEvent(legendContent, "mouseenter", function (e)
		{
			document.body.appendChild(tooltip);
			tooltip.style.visibility = "hidden";
			var rect = legendContent.getBoundingClientRect();
			tooltip.style.left = (rect.left + rect.right) / 2 - tooltip.clientWidth / 2 + "px";
			tooltip.style.top = rect.bottom + "px";
			tooltip.style.visibility = "visible";
		});
		AttachEvent(legendContent, "mouseleave", function (event)
		{
			document.body.removeChild(tooltip);
		});
		return { label: label, src: src, node: legendContent };
	};
	var createLegendTable = function (tLayer, params, tp)
	{
		var legendTable = document.createElement("table");
		sg.addClass(legendTable, "legend-table");
		if (tLayer.getUniqueSymbols && tLayer.getUniqueSymbols())
		{
			var featureType = tLayer.getFeatureType();
			var items = [];
			var symbols = tLayer.getUniqueSymbols();
			if (symbols)
			{
				var cels = [];
				var defaultCell = null;
				var colCount = params ? typeof params.colCount == "number" ? params.colCount : defaultColCount : defaultColCount;
				var rowCount = Math.ceil((symbols.symbols.length + 1) / colCount);
				for (var r = 0; r < rowCount; r++)
				{
					var tRow = legendTable.insertRow(-1);
					for (var c = 0; c < colCount; c++)
					{
						var cel = tRow.insertCell(-1);
						cel.vAlign = "top";
						cels.push(cel);
					}
				}
				for (var s = 0; s < symbols.symbols.length; s++)
				{
					var legendItem;
					if (symbols.defaultSymbol)
						legendItem = createLegendItem(symbols.symbols[s].label, tLayer.getResource(s + 1));
					else
						legendItem = createLegendItem(symbols.symbols[s].label, tLayer.getResource(s));
					legendItem.layer = tLayer;
					legendItem.value = symbols.symbols[s].value;
					items.push(legendItem);
					cels[s].appendChild(legendItem.node);
					(function ()
					{
						var i = s;
						var sItem = legendItem;
						AttachEvent(legendItem.node, "click", function ()
						{
							tp.onSelectionChanged({ layer: tLayer, field: symbols.field, symbol: symbols.symbols[i], item: sItem, featureType: featureType });
						}, false);
					})();
				}
				if (symbols.defaultSymbol)
				{
					legendItem = createLegendItem(symbols.defaultSymbol, tLayer.getResource(0));
					legendItem.layer = tLayer;
					(function ()
					{
						var sItem = legendItem;
						AttachEvent(legendItem.node, "click", function ()
						{
							tp.onSelectionChanged({ item: sItem, layer: tLayer });
						}, false);
					})();
					items.push(legendItem);
					cels[symbols.symbols.length].appendChild(legendItem.node);
				}
				return { items: items, node: legendTable };
			}
		}
		else if (tLayer.getResource)
		{
			var items = [];
			var row = legendTable.insertRow(-1);
			var cell = row.insertCell(-1);
			var legendItem = createLegendItem(null, tLayer.getResource());
			(function ()
			{
				var sItem = legendItem;
				AttachEvent(legendItem.node, "click", function ()
				{
					tp.onSelectionChanged({ item: sItem, layer: tLayer });
				}, false);
			})();
			cell.appendChild(legendItem.node);
			items.push(legendItem);
			return { items: items, node: legendTable };
		}
	};
	var createLayersLegend = function (layers, srcNode, tp)
	{
		var items = [];
		for (var l = 0 ; l < layers.length ; l++)
		{
			var tLayer = layers[l];
			if (!tLayer.getName)
				continue;
			var legendContainer = document.createElement("div");
			var legendContent = document.createElement("div");
			var legendTitle = document.createElement("div");
			sg.addClass(legendContainer, "group-container");
			sg.addClass(legendContent, "group-content");
			sg.addClass(legendTitle, "group-title");
			sg.addClass(legendContainer, "group-container");
			sg.addClass(legendContent, "group-content");
			sg.addClass(legendTitle, "group-title");
			legendContainer.appendChild(legendTitle);
			legendContainer.appendChild(legendContent);
			srcNode.appendChild(legendContainer);
			legendTitle.innerHTML = tLayer.getName();
			table = createLegendTable(tLayer, null, tp);
			if (table)
			{
				legendContent.appendChild(table.node);
				if (table.items)
					items = items.concat(table.items);
			}
			if (tLayer.getLayers)
			{
				var subContainer = document.createElement("div");
				legendContent.appendChild(subContainer);
				var subLayers = tLayer.getLayers();
				items = items.concat(createLayersLegend(subLayers, subContainer, tp).items);
			}
		}
		return { items: items };
	};
	var Edit = function (pMapBase)
	{
		this.ExitMapEvent = null;
		var hObj = pMapBase.getHPackage();
		var ptPos = null;
		var part = 0;
		var fldDlg = null;
		var pGeomertry = null;
		var pLayer = null;
		var bEndEdit = false;
		var Values = new Array;
		var pMouseDown = function (tEvent)
		{
			if (!pLayer)
				return;
			if (pLayer.ExecuteUpdate == null)
				return false;
			nFeatType = pLayer.getFeatureType();
			ptPos = pMapBase.getCursorPosition(tEvent);
			if (tEvent.button != 0)
				return;
			
			var mapPt = pMapBase.ToMapPoint(ptPos.X, ptPos.Y);
			if (fldDlg != null && fldDlg.bOpen == false)
				pGeomertry == null;
			
			if (nFeatType == MapLayer.enumFeatureType.Point && pGeomertry == null)
			{
				if (fldDlg != null && fldDlg.bOpen == true)
					return;
				
				pGeomertry = new Point(pMapBase);
				pGeomertry.SetPoint(mapPt);
				pGeomertry.Editable(true);
				fldDlg = new AttributeDialog(pMapBase.getHPackage().ownerDocument.body, pMapBase, ptPos.X + 10, ptPos.Y + 10);
				fldDlg.Open(pLayer, "", pGeomertry, Values);
				pMapBase.RemoveLayer(pGeomertry);
				pGeomertry = null;
			}
			else if (nFeatType == MapLayer.enumFeatureType.LineString)
			{
				if (pGeomertry == null)
				{
					if (fldDlg != null && fldDlg.bOpen == true)
						return;
					pGeomertry = new Polyline(pMapBase);
					pGeomertry.Editable(false);
				}
				pGeomertry.AddPoint(mapPt);
			}
			else if (nFeatType == MapLayer.enumFeatureType.Polygon)
			{
				if (pGeomertry != null)
				{
					var pts = pGeomertry.getPoints();
					var i = pts.length - 1;
					var pt = pMapBase.FromMapPoint(pts[i][0].X, pts[i][0].Y);
					if (Math.abs(pt.X - ptPos.X) < 10 && Math.abs(pt.Y - ptPos.Y) < 10)
					{
						if (pts[part + 1] == null && pGeomertry.Verify() == true)
						{
							part += 1;
							return false;
						}
					}
				}
				else
				{
					if (fldDlg != null && fldDlg.bOpen == true)
						return;
					pGeomertry = new Polygon(pMapBase);
					pGeomertry.Editable(false);
				}
				pGeomertry.AddPoint(part, mapPt);
			}
			pMapBase.RefreshMap(true);
		};
		var pDblClick = function (tEvent)
		{
			if (pLayer == null)
				return;
			ptPos = pMapBase.getCursorPosition(tEvent);
			if (nFeatType == MapLayer.enumFeatureType.Point)
				return;
			if (pGeomertry != null)
			{
				if (nFeatType == MapLayer.enumFeatureType.Polygon)
				{
					pGeomertry.Verify();
					pGeomertry.Editable(true);
					pGeomertry.RebuildElement();
					part = 0;
				}
				else
					pGeomertry.Editable(true);
				
				fldDlg = new AttributeDialog(pMapBase.getHPackage().ownerDocument.body, pMapBase, ptPos.X + 10, ptPos.Y + 10);
				if (fldDlg != null)
					fldDlg.Open(pLayer, "", pGeomertry, Values);
				pMapBase.RemoveLayer(pGeomertry);
				pGeomertry = null;
			}
			bEndEdit = true;
			pLayer = null;
			return false;
		};
		this.start = function (tLayer, values)
		{
			var nFeatType = null;
			bEndEdit = false;
			pLayer = tLayer;
			Values = values;
			AttachEvent(hObj, "click", pMouseDown, false);
			AttachEvent(hObj, "dblclick", pDblClick, false);
		};
		this.stop = function ()
		{
			if (bEndEdit == false && pGeomertry)
			{
				pGeomertry.Destroy();
				pGeomertry = null;
			}
			DetachEvent(hObj, "click", pMouseDown, false);
			DetachEvent(hObj, "dblclick", pDblClick, false);
			pLayer = null;
		};
	};
	window.TemplatePickerTool = function ()
	{
		var edit;
		var that = this;
		var onSelectionChanged = function (e)
		{
			if (!edit)
				return;
			
			edit.stop();
			edit.start(e.layer, e.field ? { "field": e.field.value, value: e.symbol.value} : null);
		};
		this.templatePicker = null;
		this.panel = null;
		this.InitMapEvent = function (pMapBase)
		{
			if (this.panel)
				return;
			if (!edit)
				edit = new Edit(pMapBase);
			
			this.panel = new SWGPanel(document.body, 0, true, true);
			var frame = this.panel.getViewFrame();
			frame.innerHTML = "";
			this.panel.putTitle("Template Picker");
			this.panel.setClosedEvent(function ()
			{
				that.ExitMapEvent();
			});
			var layers = pMapBase.getLayers();
			this.templatePicker = new TemplatePicker(frame, { layers: layers, onSelectionChanged: onSelectionChanged });
			this.panel.FitFrameSize();
		};
		this.ExitMapEvent = function ()
		{
			if (edit)
				edit.stop();
			
			if (this.panel)
			{
				this.panel.FinalRelease();
				this.panel = null;
			}
		};
	};
	window.TemplatePicker = function (srcNode, param)
	{
		if (!srcNode)
			return null;
		
		var container = document.createElement("div");
		var items;
		container.setAttribute("class", "template-picker");
		container.setAttribute("className", "template-picker");
		container.innerHTML = "No Template";
		srcNode.appendChild(container);
		if (param && param.layers)
		{
			container.innerHTML = "";
			items = createLayersLegend(param.layers, container, this).items;
		}
		this.onSelectionChanged = function (e)
		{
			if (items)
			{
				for (var i = 0; i < items.length; i++)
					toggleClass(items[i].node, "normal");
				
				toggleClass(e.item.node, "selected");
			}
			if (param.onSelectionChanged)
				param.onSelectionChanged.call(this, e);
		};
	};
	sg.TemplatePickerTool = function ()
	{
		var edit;
		var draw;
		var that = this;
		var currentLayer;
		var currentTemplate;
		var currentGraphics = [];
		var onSelectionChanged = function (e)
		{
			var layer = e.layer;
			currentLayer = e.layer;
			currentTemplate = e;
			var featureType = layer.getFeatureType();
			if (that.mapbase.drawingGraphicsLayer)
			{
				switch (featureType)
				{
					case MapLayer.enumFeatureType.Point:
						draw.activate(sg.Draw.POINT);
						break;
					case MapLayer.enumFeatureType.LineString:
						draw.activate(sg.Draw.LINESTRING);
						break;
					case MapLayer.enumFeatureType.Polygon:
						draw.activate(sg.Draw.POLYGON);
						break;
					default:
						break;
				}
			}
		};
		var fldDlg;
		var onDrawEnd = function (e)
		{
			var dialogPos;
			var graphic = new sg.Graphic;
			graphic.geometry = e.geometry;
			if (e.geometry instanceof sg.geometry.Polygon || e.geometry instanceof sg.geometry.Extent)
			{
				graphic.symbol = new sg.symbols.SimpleFillSymbol;
				graphic.symbol.outline.setWidth(3);
			}
			else if (e.geometry instanceof sg.geometry.LineString)
			{
				graphic.symbol = (new sg.symbols.SimpleLineSymbol).setColor(new sg.Color(128, 255, 128, 1));
				graphic.symbol.setWidth(4);
			}
			else if (e.geometry instanceof sg.geometry.Point || e.geometry instanceof sg.geometry.MultiPoint)
			{
				var symbol = (new sg.symbols.SimpleMarkerSymbol).setStyle(sg.symbols.SimpleMarkerSymbol.STYLE_SQUARE).setSize(16).setOutline(new sg.symbols.SimpleLineSymbol);
				graphic.symbol = symbol;
			}
			
			that.mapbase.drawingGraphicsLayer.add(graphic);
			currentGraphics.push(graphic);
			fldDlg = new sg.AttributeInspector(that.mapbase.getHPackage().ownerDocument.body, that.mapbase, 100, 100);
			if (fldDlg != null)
			{
				var deValue = {};
				if (currentTemplate.field)
				{
					deValue[currentTemplate.field.value] = currentTemplate.symbol.value;
				}
				function ReActivate()
				{
					var featureType = currentLayer.getFeatureType();
					switch (featureType)
					{
						case MapLayer.enumFeatureType.Point:
							draw.activate(sg.Draw.POINT);
							break;
						case MapLayer.enumFeatureType.LineString:
							draw.activate(sg.Draw.LINESTRING);
							break;
						case MapLayer.enumFeatureType.Polygon:
							draw.activate(sg.Draw.POLYGON);
							break;
						default:
							break;
					}
				}
				fldDlg.on("update", ReActivate);
				fldDlg.on("delete", ReActivate);
				fldDlg.on("cancel", ReActivate);
				fldDlg.Open(currentLayer, "", graphic, deValue);
			}
			draw.deactivate();
		};
		this.templatePicker = null;
		this.panel = null;
		this.InitMapEvent = function (mapbase)
		{
			if (this.panel)
				return;
			this.mapbase = mapbase;
			if (!edit)
				edit = new sg.Edit(mapbase);
			if (!draw)
			{
				draw = new sg.Draw(mapbase);
				draw.on("draw-end", onDrawEnd);
			}
			this.panel = new SWGPanel(document.body, 0, true, true);
			var frame = this.panel.getViewFrame();
			frame.innerHTML = "";
			this.panel.putTitle("Template Picker");
			this.panel.setClosedEvent(function () { that.ExitMapEvent(); });
			var layers = mapbase.getLayers();
			this.templatePicker = new sg.controls.TemplatePicker({ layers: layers, onSelectionChanged: onSelectionChanged }, frame);
			this.templatePicker.on("select", onSelectionChanged);
			this.panel.FitFrameSize();
		};
		this.ExitMapEvent = function ()
		{
			if (draw && this.mapbase.drawingGraphicsLayer)
				draw.deactivate();
			
			for (var i = 0 ; i < currentGraphics.length ; i++)
				this.mapbase.drawingGraphicsLayer.remove(currentGraphics[i]);
			
			currentGraphics = [];
			if (this.panel)
			{
				this.panel.FinalRelease();
				this.panel = null;
			}
		};
	};
	sg.controls.TemplatePicker = sg.controls.ControlBase.extend(
	{ 
		initialize: function (param, srcNode)
		{
			sg.controls.ControlBase.prototype.initialize.apply(this, arguments);
			var items;
			var that = this;
			sg.addClass(this.node, "template-picker");
			this.node.innerHTML = "No Template";
			if (param && param.layers)
			{
				this.node.innerHTML = "";
				items = createLayersLegend(param.layers, this.node, this).items;
			}
			this.onSelectionChanged = function (e)
			{
				if (items)
				{
					for (var i = 0; i < items.length; i++)
					{
						sg.addClass(items[i].node, "normal");
						sg.removeClass(items[i].node, "selected");
					}
					if (this.selectedTemplate && e.item.node == this.selectedTemplate.item.node)
						this.selectedTemplate = null;
					else
					{
						this.selectedTemplate = e;
						sg.toggleClass(e.item.node, "selected");
					}
				}
				this.trigger("select", this.selectedTemplate);
			};
		}, 
		getSelected: function ()
		{
			var that = this;
			return that.selectedTemplate ? that.selectedTemplate : null;
		},
		events: ["select"]
	});
})();