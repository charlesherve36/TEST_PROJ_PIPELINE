sg.layers.MapImageLayer = sg.layers.MapImageLayer || function()
{
	var l = sg.layers.Layer.extend(
	{
		url: null,
		images: null,
		initialize: function()
		{
			sg.layers.Layer.prototype.initialize.call(this);
			this.images = [];
		},
		addImage: function(p)
		{
			if (!(p instanceof sg.layers.MapImage))
				return;
			var length = this.images.length;
			for (var m = 0 ; m < length ; m++)
			{
				if (this.images[m] == p)
					return;
			}
			this.images.push(p);
			this.createImgNode(this.images[this.images.length - 1]);
		},
		removeAllImages: function()
		{
			var length = this.images.length;
			for (var m = 0 ; m < length ; m++)
			{
				var tImg = this.images[m];
				if (tImg.imgNode && tImg.imgNode.parentNode)
				{
					tImg.imgNode.parentNode.removeChild(tImg.imgNode);
				}
			}
			this.image = [];
		},
		removeImage: function(image)
		{
			var length = this.images.length;
			for (var m = 0 ; m < length ; m++)
			{
				if (this.images[m] == image)
				{
					var tImg = this.images[m];
					this.images.splice(m, 1);
					if (tImg.imgNode && tImg.imgNode.parentNode)
					{
						tImg.imgNode.parentNode.removeChild(tImg.imgNode);
					}
					break;
				}
			}
		},
		createImgNode: function(img)
		{
			var imgNode = document.createElement("img");
			imgNode.style.position = "absolute";
			imgNode.src = img.href;
			
			if (typeof img.width == "number")
				imgNode.width = img.width;
			if (typeof img.height == "number")
				imgNode.height = img.height;
			if (typeof img.opacity == "number")
				imgNode.style.opacity = img.opacity;
			
			img.imgNode = imgNode;
			this.node.appendChild(imgNode);
			return imgNode;
		},
		Initialize: function(argumrnts)
		{
			sg.layers.Layer.prototype.Initialize.apply(this, arguments);
			var length = this.images.length;
			for (var m = 0 ; m < length ; m++)
			{
				if (!this.images[m].imgNode)
					this.createImgNode(this.images[m]);
				this.updateImage(this.images[m]);
			}
		},
		RemoveSelf: function()
		{
			sg.layers.Layer.prototype.RemoveSelf.call(this);
			var length = this.images.length;
			for (var m = 0 ; m < length ; m++)
			{
				this.images[m].imgNode = null;
			}
		},
		updateImage: function(p)
		{
			if (!this.map || !p.imgNode)
				return;
			var leftTop = this.map.FromMapPoint(p.extent.xmin, p.extent.ymax);
			var rightBottom = this.map.FromMapPoint(p.extent.xmax, p.extent.ymin);
			p.imgNode.style.left = leftTop.X + "px";
			p.imgNode.style.top = leftTop.Y + "px";
			p.imgNode.width = rightBottom.X - leftTop.X;
			p.imgNode.height = rightBottom.Y - leftTop.Y;
		},
		UpdateElement: function()
		{
			var length = this.images.length;
			for (var m = 0 ; m < length ; m++)
			{
				this.updateImage(this.images[m]);
			}
		}
	});
	return l;
}();