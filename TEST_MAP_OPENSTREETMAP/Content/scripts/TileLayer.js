sg.layers.TiledLayer = function()
{
	var Vtiles = [];
	var Tile = sg.Class.extend(
	{
		url: "",
		level: null,
		loadEffect: false,
		node: null,
		layer: null,
		extent: null,
		cancel: false,
		animationDuration: 200,
		destroy: function()
		{
			this.cancel = true;
			sg.removeFromParent(this.node);
		},
		initialize: function(url, extent, level, options, type)
		{
			this.url = url;
			this.level = level;
			this.extent = extent;
			if (options)
			{
				this.loadEffect = options.loadEffect;
				this.layer = options.layer;
			}
			
			if (type == "VectorTiledLayer") //check tile type
			{
				this.targetgraphics = [];
				return;
			}
			else
			{
				this.node = document.createElement("img");
				this.node.style.position = "absolute";
				this.node.style.display = "none";
				sg.setOpacity(this.node, 0);
				var self = this;
				this.node.onload = function()
				{
					if (self.cancel)
						return;
					self.node.style.display = "";
					self.layer.getNode().appendChild(self.node);
					if (self.loadEffect && sg.fx)
					{
						var ani = sg.fx.createAnimation(
						{
							duration: self.animationDuration,
							type: sg.features.animationFrame ? "requestAnimation" : "setTimeout",
							onAnimation: function(percent)
							{
								sg.setOpacity(self.node, percent);
							},
							onEnd: function()
							{
								sg.setOpacity(self.node, 1);
							}
						});
						ani.play();
					}
					else
						sg.setOpacity(self.node, 1);
					self.trigger("load");
					self.trigger("complete");
				};
				this.node.onerror = function()
				{
					self.trigger("error");
					self.trigger("complete");
				};
				this.node.src = this.url;
			}
		},
		events:["load", "error", "complete"]
	});
		
	var tl = sg.layers.Layer.extend(
	{
		origin: null,
		tiles: null,
		node: null,
		tileInfo: null,
		spatialReference: null,
		initialize: function(options)
		{
			sg.layers.Layer.prototype.initialize.apply(this, arguments);
			this.node.style.overflow = "visible";
			this.tiles = [];
			if (options && sg.isBoolean(options.loadEffect))
				this.loadEffect = options.loadEffect;
		},
		Initialize: function()
		{
			sg.layers.Layer.prototype.Initialize.apply(this, arguments);
			this.lastScale = this.map.getScale();
			this.tileBuffer = [];
		},
		findScale: function(resolution)
		{
			if (this.tileInfo.lods.length <= 0)
				return-1;
			var sidx = 0;
			var f = Math.abs(Math.log(this.tileInfo.lods[0].resolution / resolution));
			for (var i = 0 ; i < this.tileInfo.lods.length ; i++)
			{
				var tf = Math.abs(Math.log(this.tileInfo.lods[i].resolution / resolution));
				if (tf < f)
				{
					sidx = i;
					f = tf;
				}
			}
			return sidx;
		},
		getTileUrl: function(s, x, y) //null function?
		{
			return "";
		},
		loadEffect: false,
		addTile: function(nIndexX, nIndexY, level)
		{
			if (!this.visible)
				return;
			var Resolution = this.tileInfo.lods[level].resolution;
			
			var surl = this.getTileUrl(level, nIndexX, nIndexY);
			if (!surl)
			{
				this.totalTiles_--;
				return;
			}
			
			for (var t = 0 ; t < this.tiles.length ; t++)
			{
				if (this.tiles[t].url == surl)
				{
					this.totalTiles_--;
					return;
				}
			}
			var origin = this.tileInfo.lods[level].origin ? this.tileInfo.lods[level].origin : this.tileInfo.origin;
			var dLeft = origin.x + nIndexX * Resolution * this.tileInfo.width;
			var dRight = origin.x + (nIndexX + 1) * Resolution * this.tileInfo.width;
			var dTop = origin.y - nIndexY * Resolution * this.tileInfo.height;
			var dBottom = origin.y - (nIndexY + 1) * Resolution * this.tileInfo.height;
			var tx = new sg.geometry.Extent(dLeft, dBottom, dRight, dTop);
			var tile = new Tile(surl, tx, level, {loadEffect:this.loadEffect, layer:this}, this.type);
			
			if (this.targetlayer)
				this.targetlayer.getFeatureTile(tile);
			
			var self = this;
			if (this.rebuilding)
				tile.on("complete", this.onTileLoaded);
			this.tiles.push(tile);
		},
		onTileLoaded: function()
		{
			this.layer.currentTiles_++;
			if (this.layer.currentTiles_ >= this.layer.totalTiles_)
			{
				var self = this;
				var delay = this.loadEffect ? this.animationDuration : 0;
				this.layer.removeBufferId = setTimeout(function()
				{
					self.layer.clearTileBuffer();
					self.layer.rebuilding = false;
					self.layer.currentTiles_ = 0;
					self.layer.totalTiles_ = Infinity;
				}, delay);
			}
		},
		clearTileBuffer: function()
		{
			if (this.tileBuffer)
				for (var i = 0 ; i < this.tileBuffer.length ; i++)
					this.tileBuffer[i].destroy();
			this.tileBuffer = [];
		},
		addTiles: function()
		{
			var rx = this.map.ToMapDistX(1);
			var sidx = this.findScale(rx);
			this.level = sidx;
			var sx = this.tileInfo.lods[sidx].resolution * this.tileInfo.width;
			var sy = this.tileInfo.lods[sidx].resolution * this.tileInfo.height;
			//var viewport = this.map.getExtendedViewport();
			var viewport = this.map.getTileViewport();
			var eXMin = -Infinity, eYMin = -Infinity, eXMax = Infinity, eYMax = Infinity;
			if (this.extent)
			{
				eXMin = this.extent.xmin;
				eYMin = this.extent.ymin;
				eXMax = this.extent.xmax;
				eYMax = this.extent.ymax;
			}
			var origin = this.tileInfo.lods[sidx].origin ? this.tileInfo.lods[sidx].origin : this.tileInfo.origin;
			var bX1 = Math.floor((Math.max(viewport.xmin, eXMin) - origin.x) / sx);
			var bY1 = Math.floor((origin.y - Math.min(viewport.ymax, eYMax)) / sy);
			var bX2 = Math.ceil((Math.min(viewport.xmax, eXMax) - origin.x) / sx);
			var bY2 = Math.ceil((origin.y - Math.max(viewport.ymin, eYMin)) / sy);
			
			if (this.rebuilding)
			{
				this.totalTiles_ = (bY2 - bY1) * (bX2 - bX1);
				this.currentTiles_ = 0;
			}
			//console.log("TotalTiles:" + ((bY2 - bY1) * (bX2 - bX1)));
			for (var j = bY1 ; j < bY2 ; j++)
			{
				for (var i = bX1 ; i < bX2 ; i++)
					this.addTile(i, j, sidx);
			}
		},
		UpdateElement: function()
		{
			if (!this.map || !this.tileInfo || this.tileInfo.lods.length <= 0)
				return;
			var currScale = this.map.getScale();
			if (currScale == this.lastScale)
				this.addTiles();
			
			for (var t = 0 ; t < this.tiles.length ; t++)
			{
				var tile = this.tiles[t];
				this.updateTile(tile);
			}
			for (var t = 0 ; t < this.tileBuffer.length ; t++)
			{
				var tile = this.tileBuffer[t];
				this.updateTile(tile);
			}
		},
		updateTile: function(tile)
		{
			if (!this.map || this.type == "VectorTiledLayer")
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
		RebuildElement: function() //About Tiled Change
		{
			if (!this.map || !this.visible || !this.tileInfo || this.tileInfo.lods.length <= 0)
				return;
			var currentScale = this.map.getScale();
			var scaleChanged = currentScale != this.lastScale; //Check Scale Change Or Not
			if (scaleChanged) //Zoom In/Out When Scale Change
			{
				this.rebuilding = true;
				this.clearTileBuffer();
				for (var i = 0 ; i < this.tiles.length ; i++)
					this.tileBuffer.push(this.tiles[i]);
				if (this.type == "VectorTiledLayer")//處理Zoom in/out
				{
					this.targetlayer.clear();
					for (var i = 0 ; i < this.tiles.length ; i++)
						this.tiles[i].req.abort(); //取消可能殘存該層的向量磚請求
				}
				this.tiles = [];
				this.lastScale = currentScale;
				return true;
			}
			else //Scale Not Change When Drag
			{
				var viewport = this.map.getExtendedViewport();
				var tobeRemove = [];
				var length = this.tiles.length;
				for (var t = 0 ; t < length ; t++)
				{
					var tile = this.tiles[t];
					var tileNode = tile.node;
					var remove = false;
					if (!viewport.intersect(tile.extent))
						remove = true;
					if (remove == true)
					{
						tobeRemove.push(tile);
						if (this.type == "VectorTiledLayer")
						{
							var targetgraphics = tile.targetgraphics;
							var glength =  targetgraphics.length;
							for (var i = 0 ; i < glength ; i++)
								this.targetlayer.remove(targetgraphics[i]);
							tile.req.abort(); //取消可能殘存該層的向量磚請求
						}
					}
				}
				var removelength = tobeRemove.length;
				for (t = 0 ; t < removelength ; t++)
				{
					tobeRemove[t].destroy();
					this.tiles.splice(this.tiles.indexOf(tobeRemove[t]), 1);
				}
			}
		}
	});
	return tl;
}();
function MapTileLayer(sName, ResourcePath, bLayers)
{
	var m_pMap = null;
	var m_Name = sName;
	var m_Title = sName;
	var m_dLeft = 0;
	var m_dTop = 0;
	var m_dRight = 1;
	var m_dBottom = 1;
	var m_ImgWidth = 256;
	var m_ImgHeight = 256;
	var m_ImgDepth = 8;
	var m_Visible = true;
	var m_hLayers = null;
	var m_MapLayers = new Array;
	var m_ThematicLayer = null;
	var m_Loaded = false;
	this.getName = function()
	{
		return m_Name;
	};
	this.putName = function(newVal)
	{
		m_Name = newVal;
	};
	this.getTitle = function()
	{
		return m_Title;
	};
	this.putTitle = function(newVal)
	{
		m_Title = newVal;
	};
	this.getVisible = function()
	{
		return m_Visible;
	};
	this.putVisible = function(newVal)
	{
		m_Visible = newVal;
		if (m_hLayers)
			m_hLayers.style.visibility = newVal ? "" : "hidden";
	};
	this.getResourcePath = function()
	{
		return ResourcePath;
	};
	this.getLeft = function()
	{
		return m_dLeft;
	};
	this.getTop = function()
	{
		return m_dTop;
	};
	this.getRight = function()
	{
		return m_dRight;
	};
	this.getBottom = function()
	{
		return m_dBottom;
	};
	this.getImageWidth = function()
	{
		return m_ImgWidth;
	};
	this.getImageHeight = function()
	{
		return m_ImgHeight;
	};
	this.getImageDepth = function()
	{
		return m_ImgDepth;
	};
	this.getLayers = function()
	{
		return m_MapLayers;
	};
	this.getThematicLayer = function()
	{
		return m_ThematicLayer;
	};
	this.Initialize = function(pMap)
	{
		m_pMap = pMap;
		var pNode = m_pMap.getHObject();
		m_hLayers = pNode.ownerDocument.createElement("div");
		pNode.appendChild(m_hLayers);
		m_hLayers.style.position = "absolute";
		m_hLayers.style.overflow = "hidden";
		m_hLayers.style.left = "0px";
		m_hLayers.style.top = "0px";
		m_hLayers.style.width = "100%";
		m_hLayers.style.height = "100%";
		m_hLayers.style.visibility = m_Visible ? "" : "hidden";
		for (var i = m_MapLayers.length - 1 ; i >= 0 ; i--)
			m_MapLayers[i].Initialize(pMap);
	};
	this.RemoveSelf = function()
	{
		for (var i = 0 ; i < m_MapLayers.length ; i++)
			m_MapLayers[i].RemoveSelf();
		m_pMap = null;
	};
	this.UpdateElement = function()
	{
		if (!this.getVisible())
			return;
		var i;
		for (i = 0 ; i < m_MapLayers.length ; i++)
			m_MapLayers[i].UpdateElement();
	};
	this.RebuildElement = function()
	{
		if (!this.getVisible())
			return;
		for (var i = 0 ; i < m_MapLayers.length ; i++)
			m_MapLayers[i].RebuildElement();
	};
	var OnLegendClick = function(tEvent, pLayer)
	{
		m_ThematicLayer = pLayer;
	};
	this.CreateLegend = function(pLgd)
	{
		if (m_MapLayers.length > 1)
		{
			for (var i = m_MapLayers.length - 1 ; i >= 0 ; i--)
				pLgd.CreateSubLegend(m_MapLayers[i], OnLegendClick);
		}
	};
	this.Setup = function(evlp, TileWidth, TileHeight, TileDepth)
	{
		m_dLeft = evlp.Left;
		m_dTop = evlp.Top;
		m_dRight = evlp.Right;
		m_dBottom = evlp.Bottom;
		m_ImgWidth = TileWidth;
		m_ImgHeight = TileHeight;
		m_ImgDepth = TileDepth;
	};
	this.ExecuteQuery = function(expr, bGeom, pSucceed, pFailed)
	{
		if (m_ThematicLayer == null)
			return;
		m_ThematicLayer.ExecuteQuery(expr, bGeom, pSucceed, pFailed);
	};
	this.getFeatureType = function()
	{
		if (m_ThematicLayer == null)
			return;
		return m_ThematicLayer.getFeatureType();
	};
	this.getFields = function()
	{
		if (m_ThematicLayer == null)
			return;
		return m_ThematicLayer.getFields();
	};
	function innerTileLayer(pLyrXMLNode)
	{
		var m_MapImages = new Array;
		var m_MapImagesBuffer = new Array;
		var m_hImages = null;
		var m_Visible = true;
		var m_Fields = null;
		var m_Name = "";
		var m_FeatureType = 0;
		var m_SRName = "";
		if (pLyrXMLNode)
		{
			m_Name = GetXMLNodeAttribute(pLyrXMLNode, "Name");
			m_FeatureType = parseInt(GetXMLNodeAttribute(pLyrXMLNode, "FeatureType"));
			m_SRName = GetXMLNodeAttribute(pLyrXMLNode, "SRName");
		}
		var m_Title = m_Name;
		var pFlds = FindXMLNodes(GetXMLChildNode(pLyrXMLNode, "Fields"), "Field");
		if (pFlds)
		{
			m_Fields = new Array;
			for (var i = 0 ; i < pFlds.length ; i++)
				m_Fields.push(GetXMLNodeAttribute(pFlds.item(i), "Name"));
		}
		this.getName = function()
		{
			return m_Name;
		};
		this.putName = function(newVal)
		{
			m_Name = newVal;
		};
		this.getTitle = function()
		{
			return m_Title;
		};
		this.putTitle = function(newVal)
		{
			m_Title = newVal;
		};
		this.getVisible = function()
		{
			return m_Visible;
		};
		this.putVisible = function(newVal)
		{
			m_Visible = newVal;
			if (m_hImages)
				m_hImages.style.visibility = m_Visible ? "" : "hidden";
		};
		this.getFields = function()
		{
			return m_Fields;
		};
		this.getFeatureType = function()
		{
			return m_FeatureType;
		};
		this.getSRName = function()
		{
			return m_SRName;
		};
		function AddMapImage(dLeft, dTop, dRight, dBottom, nmapLevel)
		{
			var b = new XYPoint(true, true);
			b.X = ((dLeft + dRight) / 2 - m_dLeft) / (m_dRight - m_dLeft);
			b.Y = ((dTop + dBottom) / 2 - m_dTop) / (m_dBottom - m_dTop);
			srl = b.toSerial(nmapLevel);
			if (srl == null)
				return;
			var i;
			for (i = 0 ; i < m_MapImages.length ; i++)
			{
				if (m_MapImages[i].isEqual(srl, dLeft, dTop))
					return;
			}
			m_MapImages.push(new MapTileImage(ResourcePath + "/GetTileImage?Layer=" + escape(m_Name), m_hImages, srl, dLeft, dTop, dRight, dBottom));
		}
		this.Initialize = function(pMap)
		{
			this.RemoveSelf();
			m_hImages = m_hLayers.ownerDocument.createElement("div");
			m_hLayers.appendChild(m_hImages);
			m_hImages.style.position = "absolute";
			m_hImages.style.overflow = "hidden";
			m_hImages.style.left = "0px";
			m_hImages.style.top = "0px";
			m_hImages.style.width = "100%";
			m_hImages.style.height = "100%";
			m_hImages.style.visibility = m_Visible ? "" : "hidden";
		};
		this.RemoveSelf = function()
		{
			if (m_MapImages)
			{
				while (m_MapImages.length > 0)
					m_MapImages.pop().RemoveSelf();
			}
			if (m_MapImagesBuffer)
			{
				while (m_MapImagesBuffer.length > 0)
					m_MapImagesBuffer.pop().RemoveSelf();
			}
			if (m_hImages != null)
			{
				if (m_pMap != null)
				{
					var pNode = m_pMap.getHObject();
					pNode.removeChild(m_hImages);
				}
				m_hImages = null;
			}
		};
		this.UpdateElement = function()
		{
			if (m_pMap == null || !this.getVisible())
				return;
			var dw = m_pMap.FromMapDistX(m_dRight - m_dLeft);
			var dh = m_pMap.FromMapDistY(m_dBottom - m_dTop);
			var pImgs = [m_MapImages, m_MapImagesBuffer];
			for (var j = 0 ; j < pImgs.length ; j++)
			{
				var pImg = pImgs[j];
				for (var i = 0 ; i < pImg.length ; i++)
				{
					var l = Math.pow(.5, pImg[i].getSerialNumber().length);
					var cltpt = m_pMap.FromMapPoint(pImg[i].getLeft(), pImg[i].getTop());
					var dw2 = dw * l;
					var dh2 = dh * l;
					if (dw2 < 0)
						cltpt.X -= dw2 = -dw2;
					if (dh2 < 0)
						cltpt.Y -= dh2 = -dh2;
					pImg[i].ReloadStatus(cltpt.X, cltpt.Y, dw2, dh2);
				}
			}
		};
		this.RebuildElement = function()
		{
			if (m_pMap == null || !this.getVisible())
				return;
			
			var sx = m_pMap.ToMapDistX(m_ImgWidth);
			var sy = m_pMap.ToMapDistY(m_ImgHeight);
			var xCnt = (m_dRight - m_dLeft) / sx;
			var yCnt = (m_dBottom - m_dTop) / sy;
			var sLx = Math.log(xCnt) / Math.LN2;
			var nsLx = Math.round(sLx);
			if (nsLx < 0)
				nsLx = 0;
			var xR = Math.pow(2, sLx - nsLx);
			sx *= xR;
			sy *= xR;
			var Cnt = Math.pow(2, nsLx);
			sx = (m_dRight - m_dLeft) / Cnt;
			sy = (m_dBottom - m_dTop) / Cnt;
			var UL = m_pMap.ToMapPoint(0, 0);
			var DR = m_pMap.ToMapPoint(m_pMap.getClientWidth(), m_pMap.getClientHeight());
			var bX1 = Math.max(Math.floor((UL.X - m_dLeft) / sx), 0);
			var bY1 = Math.max(Math.floor((UL.Y - m_dTop) / sy), 0);
			var bX2 = Math.min(Math.ceil((DR.X - m_dLeft) / sx), Cnt);
			var bY2 = Math.min(Math.ceil((DR.Y - m_dTop) / sy), Cnt);
			UL.X = bX1 * sx + m_dLeft;
			UL.Y = bY1 * sy + m_dTop;
			DR.X = bX2 * sx + m_dLeft;
			DR.Y = bY2 * sy + m_dTop;
			var i;
			var j;
			var dY = UL.Y;
			for (j = bY1 ; j < bY2 ; j++, dY += sy)
			{
				var dX = UL.X;
				for (i = bX1 ; i < bX2 ; i++, dX += sx)
					AddMapImage(dX, dY, dX + sx, dY + sy, nsLx);
			}
			var pArray = new Array;
			var cnt = m_MapImages.length;
			for (i = 0 ; i < cnt ; i++)
			{
				var pMI = m_MapImages[i];
				var srl = pMI.getSerialNumber();
				var dX = (pMI.getLeft() + pMI.getRight()) / 2;
				var dY = (pMI.getTop() + pMI.getBottom()) / 2;
				if (srl.length == nsLx && dX < UL.X != dX < DR.X && dY < UL.Y != dY < DR.Y)
					pArray.push(pMI);
				else if (pMI.IsComplete() && pMI.getStatus())
					m_MapImagesBuffer.push(pMI);
				else
					pMI.RemoveSelf();
			}
			m_MapImages = pArray;
			this.UpdateElement();
			var pCheckLoaded = function()
			{
				var b = true;
				for (var i = 0 ; i < m_MapImages.length ; i++)
				{
					if (!m_MapImages[i].IsComplete())
						return setTimeout(pCheckLoaded, 500);
					else
						b = m_MapImages[i].getStatus();
				}
				if (b)
				{
					while (m_MapImagesBuffer.length > 0)
						m_MapImagesBuffer.pop().RemoveSelf();
				}
			};
			setTimeout(pCheckLoaded, 500);
		};
		this.ExecuteQuery = function(expr, bGeom, pSucceed, pFailed)
		{
			pAgent = new AjaxAgent(ResourcePath + "/Query", true, true);
			pAgent.SendRequest("Layer=" + escape(this.getName()) + (bGeom ? "&GEOM=" : "&EXPR=") + escape(expr), pSucceed, null, pFailed);
		};
	}
	m_MapLayers = new Array;
	var pAgent = new AjaxAgent(ResourcePath + "/GetTileConfig", false, true);
	pAgent.SendRequest(null, function(pRequest)
	{
		var pDoc = pRequest.responseXML;
		var pNodeInfo = GetXMLChildNode(pDoc.documentElement, "Infomation");
		var pEnv = GetXMLChildNode(pNodeInfo, "Envelope");
		m_dLeft = parseFloat(GetXMLNodeAttribute(pEnv, "Left"));
		m_dTop = parseFloat(GetXMLNodeAttribute(pEnv, "Top"));
		m_dRight = parseFloat(GetXMLNodeAttribute(pEnv, "Right"));
		m_dBottom = parseFloat(GetXMLNodeAttribute(pEnv, "Bottom"));
		var pSize = GetXMLChildNode(pNodeInfo, "TileSize");
		m_ImgWidth = parseInt(GetXMLNodeAttribute(pSize, "Width"));
		m_ImgHeight = parseInt(GetXMLNodeAttribute(pSize, "Height"));
		m_ImgDepth = parseInt(GetXMLNodeAttribute(pSize, "Depth"));
		if (bLayers)
		{
			var pLyrs = FindXMLNodes(GetXMLChildNode(pNodeInfo, "Layers"), "Layer");
			if (pLyrs)
			{
				for (var i = 0 ; i < pLyrs.length ; i++)
					m_MapLayers.push(new innerTileLayer(pLyrs.item(i)));
			}
		}
		if (m_MapLayers.length == 0)
			m_MapLayers.push(new innerTileLayer(null));
		else if (m_MapLayers.length == 1)
		{
			m_MapLayers[0].putName("");
			m_MapLayers[0].putTitle(m_Title);
		}
		m_ThematicLayer = m_MapLayers[m_MapLayers.length - 1];
		m_Loaded = true;
	});
}
function MapTileImage(ResourcePath, pNode, serialNum, dLeft, dTop, dRight, dBottom)
{
	var m_hObj;
	var m_SerialNum;
	var m_dLeft;
	var m_dTop;
	var m_dRight;
	var m_dBottom;
	var m_Error = false;
	m_SerialNum = serialNum;
	m_dLeft = dLeft;
	m_dTop = dTop;
	m_dRight = dRight;
	m_dBottom = dBottom;
	var MethodPath = ResourcePath;
	var ch = MethodPath.charAt(MethodPath.length - 1);
	if (ch != "?" && ch != "&")
		MethodPath += MethodPath.indexOf("?") < 0 ? "?" : "&";
	mapurl = MethodPath + "serial=" + m_SerialNum;
	m_hObj = pNode.ownerDocument.createElement("img");
	m_hObj.onerror = function()
	{
		m_hObj.onload = null;
		m_hObj.onerror = null;
		m_Error = true;
	};
	m_hObj.onmousedown = function()
	{
		return false;
	};
	m_hObj.src = mapurl;
	m_hObj.galleryImg = false;
	m_hObj.hideFocus = true;
	m_hObj.style.MozUserSelect = "none";
	m_hObj.border = "0px";
	m_hObj.style.width = 0;
	m_hObj.style.height = 0;
	m_hObj.style.position = "absolute";
	pNode.appendChild(m_hObj);
	this.IsComplete = function()
	{
		return m_hObj.complete || m_hObj.readyState == "complete";
	};
	this.getStatus = function()
	{
		return!m_Error;
	};
	this.getHObject = function()
	{
		return m_hObj;
	};
	this.getSerialNumber = function()
	{
		return m_SerialNum;
	};
	this.getLeft = function()
	{
		return m_dLeft;
	};
	this.getTop = function()
	{
		return m_dTop;
	};
	this.getRight = function()
	{
		return m_dRight;
	};
	this.getBottom = function()
	{
		return m_dBottom;
	};
	this.RemoveSelf = function()
	{
		if (m_hObj)
		{
			m_hObj.onmousedown = null;
			pNode.removeChild(m_hObj);
		}
		m_hObj = null;
	};
	this.ReloadStatus = function(cx, cy, imgWidth, imgHeight)
	{
		var tx = cx + imgWidth;
		cx = Math.round(cx);
		var ty = cy + imgHeight;
		cy = Math.round(cy);
		m_hObj.style.left = cx + "px";
		m_hObj.style.top = cy + "px";
		m_hObj.style.width = Math.ceil(tx - cx);
		m_hObj.style.height = Math.ceil(ty - cy);
	};
	this.isEqual = function(srl, dX, dY)
	{
		return m_SerialNum == srl && Math.floor(m_dLeft) == Math.floor(dX) && Math.floor(m_dTop) == Math.floor(dY);
	};
}
function XYPoint(isRepeatX, isRepeatY)
{
	this.X = 0;
	this.Y = 0;
	this.toSerial = function(level)
	{
		if (!isRepeatX && (this.X < 0 || this.X >= 1))
			return null;
		if (!isRepeatY && (this.Y < 0 || this.Y >= 1))
			return null;
		if (level < 0)
			return null;
		if (level == 0)
			return "";
		var a = 0;
		var x = (this.X - Math.floor(this.X)) * 2;
		var y = (this.Y - Math.floor(this.Y)) * 2;
		var l = level;
		while (l > 0)
		{
			a = a * 4 + (Math.floor(x) + Math.floor(y) * 2);
			l -= 1;
			x = x % 1 * 2;
			y = y % 1 * 2;
		}
		var strTemp = "";
		var c = a < 0;
		strTemp = Math.abs(a).toString(4);
		var i;
		for (i = strTemp.length ; i < level ; i++)
			strTemp = "0" + strTemp;
		return strTemp;
	};
}
String.prototype.toXY = function(level)
{
	pos = new XYPoint;
	var a = parseInt(this, 4);
	var e = 1;
	var x = 0;
	var y = 0;
	while (level > 0)
	{
		x += e * (a % 2);
		y += e * parseInt(a % 4 / 2);
		e *= 2;
		a = Math.floor(a / 4);
		level -= 1;
	}
	pos.X = x / e;
	pos.Y = y / e;
	return pos;
};