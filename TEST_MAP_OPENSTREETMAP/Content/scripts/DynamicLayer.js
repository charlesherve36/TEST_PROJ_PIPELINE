sg.layers.DynamicLayer = sg.layers.Layer.extend(
{
	animationDuration: 200,
	loadEffect: false,
	cancel: false,
	spatialReference: null,
	initialize: function()
	{
		sg.layers.Layer.prototype.initialize.apply(this, arguments);
	},
	getImageUrl: function(extent, width, height, callback)
	{},
	onImgLoad: function()
	{
		this.node.appendChild(this.img_);
	},
	updateTile: function(tile)
	{
		if (!tile)
			return;
		var cltpt = this.map.FromMapPoint(tile.extent.xmin, tile.extent.ymax);
		var cltpt2 = this.map.FromMapPoint(tile.extent.xmax, tile.extent.ymin);
		var dw2 = cltpt2.X - cltpt.X;
		var dh2 = cltpt2.Y - cltpt.Y;
		if (dw2 < 0)
			cltpt.X -= dw2 = -dw2;
		if (dh2 < 0)
			cltpt.Y -= dh2 = -dh2;
		tile.node.style.width = Math.round(dw2) + "px";
		tile.node.style.height = Math.round(dh2) + "px";
		tile.node.style.left = Math.round(cltpt.X) + "px";
		tile.node.style.top = Math.round(cltpt.Y) + "px";
	},
	UpdateElement: function()
	{
		if (!this.map)
			return;
		this.updateTile(this.img_);
		this.updateTile(this.buff_);
	},
	RebuildElement: function()
	{
		if (!this.map || !this.visible) 
			return;
		var self = this;
		if (this.timp_ && !(this.timp_.complete || this.timp_.readyState == "complete" || this.timp_.readyState == 4))
			this.timp_.cancel = true;
		var viewport = this.map.getViewport();
		var width = this.map.getClientWidth();
		var height = this.map.getClientHeight();
		var imp = new sg.layers.MapImage({extent:viewport, width:width, height:height, href:this.getImageUrl(viewport, width, height)});
		this.timp_ = imp;
		imp.node.style.position = "absolute";
		imp.node.style.display = "none";
		sg.setOpacity(imp.node, 0);
		
		imp.node.onload = function()
		{
			if (!self.map || imp.cancel)
				return;
			self.node.appendChild(imp.node);
			self.buff_ = self.img_;
			self.img_ = imp;
			if (!self.img_)
				return;
			
			self.img_.node.style.display = "";
			self.getNode().appendChild(self.img_.node);
			
			if (self.loadEffect && sg.fx)
			{
				var ani = sg.fx.createAnimation(
				{
					duration: self.animationDuration,
					type: sg.features.animationFrame ? "requestAnimation" : "setTimeout",
					onAnimation: function(percent)
					{
						sg.setOpacity(self.img_.node, percent);
					},
					onEnd: function()
					{
						sg.setOpacity(self.img_.node, 1);
						if (self.buff_)
							sg.removeFromParent(self.buff_.node);
					}
				});
				ani.play();
			}
			else
			{
				sg.setOpacity(self.img_.node, 1);
				if (self.buff_)
					sg.removeFromParent(self.buff_.node);
			}
			self.trigger("load");
			self.trigger("complete");
		};
		imp.node.onerror = function()
		{
			self.trigger("error");
			self.trigger("complete");
		};
		imp.node.src = this.getImageUrl(viewport, width, height);
	}
});