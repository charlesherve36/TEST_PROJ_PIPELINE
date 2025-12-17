(function()
{
	sg.layers.GroupLayer = sg.layers.Layer.extend(
	{
		layers: null,
		getLayers: function()
		{
			return this.layers;
		},
		addLayer: function(lyr)
		{
			if (!this.layers)
				this.layers = [];
			var length = this.layers.length;
			for (var l = 0 ; l < length ; l++)
			{
				if (this.layers[l] == lyr)
					return;
			}
			lyr.parentLayer = this;
			lyr.hideLegend = true;
			this.layers.push(lyr);
			if (this.map)
				this.map.AddLayer(lyr);
		},
		removeLayer: function(lyr)
		{
			if (this.map)
				this.map.RemoveLayer(lyr);
			if (this.layers)
			{
				var length = this.layers.length;
				for (var l = 0 ; l < length ; l++) 
				{
					if (this.layers[l] == lyr)
					{
						this.layers.splice(l, 1);
						break;
					}
				}
			}
		},
		initialize: function()
		{
			this.layers = [];
		},
		setOpacity: function(p)
		{
			if (typeof p != "number")
				return;
			this.opacity = p;
			var length = this.layers.length;
			for (var l = 0 ; l < length ; l++)
			{
				if (this.layers[l].setOpacity)
					this.layers[l].setOpacity(p);
			}
		},
		putVisible: function(newVal)
		{
			if (typeof newVal != "boolean")
				return;
			this.visible = newVal;
			var length = this.layers.length;
			for (var l = 0 ; l < length ; l++)
			{
				if (this.layers[l].putVisible)
					this.layers[l].putVisible(newVal);
			}
			
		},
		RemoveSelf: function()
		{
			var length = this.layers.length;
			for (var l = 0 ; l < length ; l++)
				this.map.RemoveLayer(this.layers[l]);
		},
		Initialize: function(map)
		{
			this.map = map;
			var length = this.layers.length;
			for (var l = 0 ; l < length ; l++)
				this.map.AddLayer(this.layers[l]);
			this.trigger("load");
		},
		events: ["load"]
	});
})();