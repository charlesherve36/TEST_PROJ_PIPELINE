sg.LabelLayer = function()
{
	var ll = sg.GraphicsLayer.extend(
	{
		initialize: function()
		{
			this.featureLayers = [];
			sg.GraphicsLayer.prototype.initialize.call(this);
		},
		Initialize: function(mapbase)
		{
			sg.GraphicsLayer.prototype.Initialize.call(this, mapbase);
		},
		featureLayers: null,
		getLabelPoints: function(geometry)
		{
			var labelPoints = [];
			
			if (geometry instanceof sg.geometry.Point)
				labelPoints.push(new sg.geometry.Point(geometry.x, geometry.y));
			else if (geometry instanceof sg.geometry.Polygon)
				labelPoints.push(geometry.getCentroid());
			else if (geometry instanceof sg.geometry.LineString)
				labelPoints.push(geometry.getMidPoint());
			else if (geometry instanceof sg.geometry.MultiPart)
			{
				var glength = geometry.parts.length;
				for (var i = 0 ; i < glength ; i++)
				{
					var mPoints = this.getLabelPoints(geometry.parts[i]);
					var plength = mPoints.length;
					for (var j = 0 ; j < plength ; j++)
						labelPoints.push(mPoints[j]);
				}
			}
			return labelPoints;
		},
		addFeatureLayer: function(featureLayer, renderer, textExpression, labelOptions)
		{
			var self = this;
			if (!(featureLayer instanceof sg.FeatureLayer))
				return;
			
			this.featureLayers.push({featureLayer: featureLayer, renderer: renderer, textExpression: textExpression, labelOptions: labelOptions});
			sg.events.on(featureLayer, "update-end", function()
			{
				self.updateLabels(self);
			});
		},
		updateLabels: function()
		{
			that = this;
			this.clear();
			var flength = this.featureLayers.length;
			for (var i = 0 ; i < flength ; i++)
			{
				var mFl = that.featureLayers[i].featureLayer;
				var mRenderer = that.featureLayers[i].renderer || that.renderer;
				var mExpression = that.featureLayers[i].textExpression || "${GID}";
				var mOption = that.featureLayers[i].labelOptions;
				var offsetx = 0, offsety = 0;
				var glength = mFl.graphics.length;
				
				for (var j = 0 ; j < glength ; j++)
				{
					var mG = mFl.graphics[j];
					var mPoints = that.getLabelPoints(mG.geometry);
					
					var plength = mPoints.length;
					for (var k = 0 ; k < plength ; k++)
					{
						var graphic = new sg.Graphic();
						graphic.geometry = mPoints[k];
						graphic.attributes = mG.attributes;
						var template = that.templateReplace(graphic, mExpression);
						if (mRenderer)
						{
							graphic.symbol = new sg.symbols.TextSymbol();
							var mrs = mRenderer.getSymbol(graphic);
							graphic.symbol.setColor(mrs.color);
							graphic.symbol.setFont(mrs.font);
							graphic.symbol.setText(mrs.text);
							if (mOption)
							{
								if (mOption.offsetx || mOption.offsety)
								{
									if (mOption.offsetx)
										offsetx = mOption.offsetx;
									if (mOption.offsety)
										offsety = mOption.offsety;
									graphic.symbol.setOffset(offsetx, offsety);
								}
								if (mOption.align)
									graphic.symbol.setAlign(mOption.align);
							}
						}
						if (graphic.symbol && graphic.symbol instanceof sg.symbols.TextSymbol)
							graphic.symbol.setText(template);
						that.add(graphic);
					}
				}
			}
		}
	});
	return ll;
}();
if (sg && sg.layers)
{
	sg.layers.LabelLayer = sg.LabelLayer;
}
;