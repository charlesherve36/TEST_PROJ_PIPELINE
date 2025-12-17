(function()
{
	var fillAttributes = function(g, value)
	{
		var fields = value.childNodes;
		for (var f = 0 ; f < fields.length ; f++)
		{
			var field = fields[f];
			if (field.nodeType != 1)
				continue;
			var fieldName = field.nodeName;
			var value = "";
			for (var cn = 0 ; cn < field.childNodes.length ; cn++)
				value += field.childNodes[cn].nodeValue;
			g.attributes[fieldName] = field.childNodes[0] ? field.childNodes[0].nodeValue : "";
		}
	};
	var fromJSON = function(obj)
	{
		var gs = [];
		for (var g = 0 ; g < obj.geometries.length ; g++)
		{
			var result = sg.geometry.Geometry.fromWKT(obj.geometries[g]);
			gs.push(result.geometry);
		}
		return gs;
	};
	sg.FeatureLayer = sg.GraphicsLayer.extend(
	{
		initialize: function(url_or_obj, options)
		{
			sg.GraphicsLayer.prototype.initialize.call(this);
			this.session = new Date;
			this.name = options.name || options;
			if (options && options.mode)
				this.mode = options.mode;
			if (url_or_obj && typeof url_or_obj == "string")
			{
				this.url = url_or_obj;
				this.getLayerInfo();
			}
			else if (typeof url_or_obj == "object")
			{
				this.featureCollectionObject = url_or_obj;
				var symbol;
				
				if (url_or_obj.geometryType == "SGO_GT_Polygon")
					symbol = new sg.symbols.SimpleFillSymbol;
				else if (url_or_obj.geometryType == "SGO_GT_LineString")
					symbol = new sg.symbols.SimpleLineSymbol(sg.symbols.SimpleMarkerSymbol.STYLE_SOLID, new sg.Color(255, 0, 0, .5), 4);
				else if (url_or_obj.geometryType == "SGO_GT_Point")
					symbol = new sg.symbols.SimpleMarkerSymbol(sg.symbols.SimpleMarkerSymbol.STYLE_SQUARE, 8, null, new sg.Color(0, 255, 0, .8));
				
				var sr = new sg.renderers.SimpleRenderer(symbol);
				this.renderer = sr;
			}
		},
		queryRelatedFeatures: function(query, success, failed)
		{
			var that = this;
			var queryTask = new sg.tasks.QueryTask(this.url, this.name);
			queryTask.executeRelationshipQuery(query, function(featureSets)
			{
				if (success)
					success.apply(that, arguments);
				that.trigger("query-related-features-complete", featureSets);
			}, failed);
		},
		getTableRelates: function()
		{
			return this.tableRelates;
		},
		getFeatureType: function()
		{
			return this.featureType;
		},
		isEditable: function()
		{
			return this.editable;
		},
		getResource: function(symIdx)
		{
			if (typeof symIdx == "number")
				return this.url + "/GetLegend?Layer=" + encodeURIComponent(this.name) + "&Legend=" + symIdx;
			else
				return this.url + "/GetLegend?Layer=" + encodeURIComponent(this.name);
		},
		getLayerInfo: function()
		{
			var self = this;
			var pAgent = new AjaxAgent(this.url, false, true);
			pAgent.SendRequest("V=" + self.version++ + "&S=" + self.session.valueOf(), function(pRequest)
			{
				var pDoc = pRequest.responseXML;
				var pNodeInfo = GetXMLChildNode(pDoc.documentElement, "Infomation");
				var pEnv = GetXMLChildNode(pNodeInfo, "Envelope");
				var m_dLeft = parseFloat(GetXMLNodeAttribute(pEnv, "Left"));
				var m_dTop = parseFloat(GetXMLNodeAttribute(pEnv, "Top"));
				var m_dRight = parseFloat(GetXMLNodeAttribute(pEnv, "Right"));
				var m_dBottom = parseFloat(GetXMLNodeAttribute(pEnv, "Bottom"));
				self.extent = new sg.geometry.Extent(m_dLeft, m_dBottom, m_dTop, m_dRight);
				var unitNode = GetXMLChildNode(pNodeInfo, "Unit");
				if (unitNode)
					self.unit = unitNode.childNodes[0].nodeValue;
					
				var pLyrs = FindXMLNodes(GetXMLChildNode(pNodeInfo, "Layers"), "Layer");
				var pLyrXMLNode;
				if (pLyrs)
				{
					for (var i = 0 ; i < pLyrs.length ; i++)
					{
						var pLyrXMLNode = pLyrs[i];
						var m_Name = GetXMLNodeAttribute(pLyrXMLNode, "Name");
						if (m_Name === self.name)
							break;
					}
				}
				if (pLyrXMLNode)
				{
					self.featureType = parseInt(GetXMLNodeAttribute(pLyrXMLNode, "FeatureType"));
					self.editable = GetXMLNodeAttribute(pLyrXMLNode, "Editable") == "True";
					self.srName = GetXMLNodeAttribute(pLyrXMLNode, "SRName");
				}
				var pFlds = FindXMLNodes(GetXMLChildNode(pLyrXMLNode, "Fields"), "Field");
				if (pFlds)
				{
					self.fields = new Array;
					for (var i = 0 ; i < pFlds.length ; i++)
						self.fields.push(GetXMLNodeAttribute(pFlds.item(i), "Name"));
				}
				var pLegend = GetXMLChildNode(pLyrXMLNode, "Legend");
				if (pLegend)
				{
					self.uniqueSymbols = {};
					var pLegendField = pLegend.getElementsByTagName("Field")[0];
					var pDefault = pLegend.getElementsByTagName("Default")[0];
					var pSymbols = pLegend.getElementsByTagName("Symbol");
					
					if (pDefault)
						self.uniqueSymbols.defaultSymbol = pDefault.getAttribute("Label");
					if (pLegendField)
					{
						self.uniqueSymbols.field = {};
						self.uniqueSymbols.field.alias = pLegendField.getAttribute("Alias");
						self.uniqueSymbols.field.value = pLegendField.childNodes[0].nodeValue;
					}
					if (pSymbols)
					{
						self.uniqueSymbols.symbols = [];
						for (var i = 0 ; i < pSymbols.length ; i++)
						{
							var sym = {};
							sym.label = pSymbols[i].getAttribute("Label");
							sym.value = pSymbols[i].getElementsByTagName("Value")[0].childNodes[0].nodeValue;
							self.uniqueSymbols.symbols.push(sym);
						}
					}
				}
				var relatedTables = GetXMLChildNode(pLyrXMLNode, "TableRelates");
				if (relatedTables)
				{
					var relatedTablNodes = FindXMLNodes(relatedTables, "TableRelate");
					if (relatedTablNodes.length > 0)
					{
						self.tableRelates = [];
						for (var t = 0 ; t < relatedTablNodes.length ; t++)
						{
							var relatedTabl = relatedTablNodes[t];
							var rtObj =
							{
								"name": GetXMLNodeAttribute(relatedTabl, "Name"),
								"title": GetXMLNodeAttribute(relatedTabl, "Title"),
								"targetField": GetXMLNodeAttribute(relatedTabl, "TargetField"),
								"sourceField": GetXMLNodeAttribute(relatedTabl, "SourceField")
							};
							self.tableRelates.push(rtObj);
						}
					}
				}
			});
		},
		getFields: function()
		{
			return this.fields;
		},
		getUniqueSymbols: function()
		{
			return this.uniqueSymbols;
		},
		Initialize: function(mapbase)
		{
			sg.GraphicsLayer.prototype.Initialize.call(this, mapbase);
			if (this.url && typeof this.url == "string")
				this.getFeatures();
			else if (typeof this.featureCollectionObject == "object")
			{
				var gs = fromJSON(this.featureCollectionObject);
				for (var g = 0 ; g < gs.length ; g++)
					this.add(gs[g]);
			}
		},
		getSelectedFeatures: function()
		{
			return this.graphics.filter(function(g)
			{
				return g.selected;
			});
		},
		version: 0,
		applyEdit: function(adds, updates, deletes, callback, errCallback)
		{
			var self = this;
			var added = [];
			if (Array.isArray(adds))
			{
				adds.forEach(function(g)
				{
					if (!g)
						return;
					pAgent = new AjaxAgent(self.url + "/Update", false, true);
					var values = "";
					for (var field in g.attributes)
						values += "," + g.attributes[field];
					if (values[0] == ",")
						values = values.substring(1);
					pAgent.SendRequest("V=" + self.version + "&S=" + self.session.valueOf() + "&Layer=" + self.name + "&ID=&GEOM=" + g.geometry.toWkt() + "&Values=" + values,
					function(e)
					{
						var xml = e.responseXML;
						var success = xml.documentElement.getAttribute("Status") == "True";
						var id = xml.documentElement.getAttribute("ID");
						added.push({id:id, success:success});
						if (!success)
							return;
						g.id = id;
						self.add(g);
					}, null, null);
					self.version++;
				});
			}
			var updated = [];
			if (Array.isArray(updates))
			{
				updates.forEach(function(g)
				{
					if (!g)
						return;
					pAgent = new AjaxAgent(self.url + "/Update", false, true);
					var values = "";
					for (var field in g.attributes)
						values += "," + g.attributes[field];
					if (values[0] == ",")
						values = values.substring(1);
					
					pAgent.SendRequest("V=" + self.version + "&S=" + self.session.valueOf() + "&Layer=" + self.name + "&ID=" + g.id + "&GEOM=" + g.geometry.toWkt() + "&Values=" + values, 
					function(e)
					{
						var xml = e.responseXML;
						var success = xml.documentElement.getAttribute("Status") == "True";
						var id = xml.documentElement.getAttribute("ID");
						updated.push({id:id, success:success});
					}, null, null);
					self.version++;
				});
			}
			var deleted = [];
			if (Array.isArray(deletes))
			{
				deletes.forEach(function(g)
				{
					if (!g)
						return;
					pAgent = new AjaxAgent(self.url + "/Delete", false, true);
					var values = "";
					for (var field in g.attributes)
						values += "," + g.attributes[field];
					if (values[0] == ",")
						values = values.substring(1);
					pAgent.SendRequest("V=" + self.version + "&S=" + self.session.valueOf() + "&Layer=" + self.name + "&ID=" + g.id, 
					function(e)
					{
						var xml = e.responseXML;
						var success = xml.documentElement.getAttribute("Status") == "True";
						var id = xml.documentElement.getAttribute("ID");
						deleted.push({id:id, success:success});
						if (!success)
							return;
						self.remove(g);
					}, null, null);
				});
			}
			var results = {adds: added, updates: updated, removes: deleted};
			if (callback)
				callback.call(this, results);
			this.trigger("edits-complete", results);
		},
		selectionSymbol: null,
		setSelectionSymbol: function(symbol)
		{
			this.selectionSymbol = symbol;
		},
		selectFeatures: function(query, method, callback, failBack)
		{
			var that = this;
			var method = method in sg.layers.FeatureLayer ? method : sg.layers.FeatureLayer.SELECTION_NEW;
			var queryTask = new sg.tasks.QueryTask(this.url, this.name);
			queryTask.execute(query, function(featureSet)
			{
				var removeExistingFeature = function(currents, news)
				{
					currents.filter(function(currentGraphic)
					{
						return news.some(function(currentValue)
						{
							return currentGraphic.id == currentValue.id;
						});
					}).forEach(function(remove)
					{
						that.remove(remove);
					});
				};
				var features = featureSet.features;
				if (method == sg.layers.FeatureLayer["SELECTION_ADD"])
				{
					removeExistingFeature(that.graphics, features);
					features.forEach(function(f)
					{
						f.selected = true;
						if (that.selectionSymbol)
							f.symbol = that.selectionSymbol;
						that.add(f);
					});
				}
				else if (method == sg.layers.FeatureLayer["SELECTION_NEW"])
				{
					that.clear();
					features.forEach(function(f)
					{
						f.selected = true;
						if (that.selectionSymbol)
							f.symbol = that.selectionSymbol;
						that.add(f);
					});
				}
				else if (method == sg.layers.FeatureLayer["SELECTION_SUBTRACT"])
				{
					removeExistingFeature(that.graphics, features);
				}
				that.trigger("selection-complete", {feature: featureSet.features, method: method});
				if (callback)
					callback.call(this, {features:features});
			});
		},
		definitionExpression: "1 = 1",
		getDefinitionExpression: function()
		{
			return this.definitionExpression;
		},
		setDefinitionExpression: function()
		{
			this.definitionExpression = p;
		},
		clearSelection: function()
		{
			this.graphics.forEach(function(g)
			{
				g.selected = false;
			});
			if (this.mode == "MODE_SELECTION")
				this.clear();
			this.trigger("selection-clear");
		},
		getFeatures: function()
		{
			this.trigger("update-start");
			var self = this;
			var queryTask = new sg.tasks.QueryTask(this.url, this.name);
			var query = new sg.tasks.Query;
			query.where = this.definitionExpression;
			if (this.mode == sg.FeatureLayer.MODE_ONDEMAND)
			{
				var clientWidth = this.map_.getClientWidth();
				var clientHeight = this.map_.getClientHeight();
				var lt = this.map_.ToMapPoint(0, 0);
				var rb = this.map_.ToMapPoint(clientWidth, clientHeight);
				var v = new sg.geometry.Extent(lt.X, rb.Y, rb.X, lt.Y);
				if (this.viewport && this.viewport.toWkt() == v.toWkt())
					return;
				this.viewport = v;
				this.clear();
				query.geometry = this.viewport;
			}
			else if (this.mode == sg.FeatureLayer.MODE_SNAPSHOT)
			{
				if (this.snapshot_loaded)
				{
					sg.GraphicsLayer.prototype.RebuildElement.call(self);
					return;
				}
			}
			else
			{
				sg.GraphicsLayer.prototype.RebuildElement.call(self);
				return;
			}
			queryTask.execute(query, function(featureSet)
			{
				for (var i = 0 ; i < featureSet.features.length ; i++)
					self.add(featureSet.features[i]);
				if (self.mode == sg.FeatureLayer.MODE_SNAPSHOT)
					self.snapshot_loaded = true;
				sg.GraphicsLayer.prototype.RebuildElement.call(self);
				self.trigger("update-end");
			});
		},
		getFeature: function()
		{
			var self = this;
			var queryTask = new sg.tasks.QueryTask(this.url, this.name);
			var query = new sg.tasks.Query;
			query.where = this.definitionExpression;
			queryTask.execute(query, function(featureSet)
			{
				for (var i = 0 ; i < featureSet.features.length ; i++)
					self.add(featureSet.features[i]);
			});
			
		},
		getFeatureInExtent: function(extent)
		{
			var self = this;
			var queryTask = new sg.tasks.QueryTask(this.url, this.name);
			var query = new sg.tasks.Query;
			query.geometry = extent;
			queryTask.execute(query, function(featureSet)
			{
				for (var i = 0 ; i < featureSet.features.length ; i++)
					self.add(featureSet.features[i]);
				sg.GraphicsLayer.prototype.RebuildElement.call(self);
				self.trigger("update-end");
			});
		},
		mode: "MODE_SNAPSHOT",
		RebuildElement: function()
		{
			this.getFeatures();
		},
		statics:
		{
			"SELECTION_ADD": "SELECTION_ADD",
			"SELECTION_NEW": "SELECTION_NEW",
			"SELECTION_SUBTRACT": "SELECTION_SUBTRACT",
			"MODE_SELECTION": "MODE_SELECTION",
			"MODE_ONDEMAND": "MODE_ONDEMAND",
			"MODE_SNAPSHOT": "MODE_SNAPSHOT"
		},
		events: ["update-start", "update-end", "selection-complete", "selection-clear", "edits-complete", "query-related-features-complete"],
		url: "",
		layerName: ""
	});
	if (sg.layers)
	{
		sg.layers.FeatureLayer = sg.FeatureLayer;
	}
})();