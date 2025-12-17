sg.controls.Compass = function()
{
	var mobile = CheckDevice();
	var m = sg.controls.ControlBase.extend(
	{
		initialize:function(param, node)
		{
			sg.controls.ControlBase.prototype.initialize.apply(this, arguments);
			if (param.map instanceof sg.Map)
				this.map = param.map;
			this.img = document.createElement("img");
			this.id = "compass";
			this.img.ondragstart = function()
			{
				return false;
			};
			this.img.id = "compass";
			
			var that = this;
			this.img.src = this.url;
			this.node.appendChild(this.img);
			
			if (sg.features.cssTransform)
			{
				this.map.on("angle-changed", function(e)
				{
					sg.style(that.img, "transform", "rotate(" + e.newAngle + "deg)");
				});
				var ani, ev;
				if (!mobile)
					ev = "click";
				else
					ev = "touchstart";
				
				AttachEvent(this.img, ev, function(e)
				{
					if (ani)
						return;
					var da = that.map.getAngle() % 360;
					ani = new sg.fx.createAnimation(
					{
						easing:sg.fx.easing.quadOut,
						onAnimation:function(e)
						{
							var an = da * (1 - e);
							that.map.setAngle(an);
							that.map.RefreshMap(true);
						},
						onEnd:function()
						{
							that.map.setAngle(0);
							ani = null;
						}
					});
					ani.play();
				});
			}
		},
		url:"images/compass.png", map:null
	});
	return m;
}();