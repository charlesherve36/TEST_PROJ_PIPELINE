var mobile = CheckDevice();
function Toolbuttonclick(item, ToolId)
{
	var id = item.id;
	var check = FindXMLNodeById(document, ToolId).style.width;
	var toolback = FindXMLNodesByClassName (document, "toolbar");
	if (!mobile)
	{
		if (gQue && FindXMLNodeById(document, "Findmenu").style.width == "300px")
			gQue.clearResult();
		
		for (var i = 0; i < toolback.length ; i++)
			toolback[i].style.width = "0px";
		if (check == "0px" || check == "" || check == "0")
		{
			FindXMLNodeById(document, ToolId).style.width = "300px";
			FindXMLNodeById(document, "index_map").style.zIndex = "0";
			FindXMLNodeById(document, "Coordinate").style.zIndex = "0";
		}
		if (gMea && ToolId == "Measuremenu" && gMea.activechecked == "unactive")
			gMea.ActiveMeasureTool();
		else if (gMea && ToolId != "Measuremenu" && gMea.activechecked == "active")
			gMea.ExitMapEvent();
		if (gEdi && ToolId == "Editmenu" && gEdi.activechecked == "unactive")
			gEdi.ActiveMapEvent();
		else if (gEdi && gEdi.activechecked == "active")
			gEdi.ExitMapEvent(true);
		if (gQue && ToolId == "Findmenu" && gQue.activechecked == "unactive")
			gQue.ActiveMapEvent();
		else if (gQue && gQue.activechecked == "active")
			gQue.ExitMapEvent(true);
		if (gPri && ToolId == "Printmenu" && gPri.activechecked == "unactive")
			gPri.ActiveMapEvent();
		else if (gPri && gPri.activechecked == "active")
			gPri.ExitMapEvent();
		if (gPro && ToolId == "Geo-processmenu" && gPro.activechecked == "unactive")
			gPro.ActiveMapEvent();
		else if (gPro && gPro.activechecked == "active")
			gPro.ExitMapEvent();
	}
	else
	{
		if (check == "0px" || check == "" || check == "0")
		{
			FindXMLNodeById(document, "MobileToolmenu").style.width = "0px";
			FindXMLNodeById(document, ToolId).style.width = "80%";
			FindXMLNodeById(document, ToolId).style.zIndex = "32767";
		}
		if (gMea && ToolId == "Measuremenu" && gMea.activechecked == "unactive")
			gMea.ActiveMeasureTool();
		
		if (gEdi && ToolId == "Editmenu" && gEdi.activechecked == "unactive")
			gEdi.ActiveMapEvent();
	
		if (gQue && ToolId == "Findmenu" && gQue.activechecked == "unactive")
			gQue.ActiveMapEvent();
	}	
}
function Titlebuttonclick(item, ToolId)
{
	var id = item.id;
	var check = FindXMLNodeById(document, ToolId).style.width;
	if (check == "300px")
	{
		FindXMLNodeById(document, ToolId).style.width = "0px";
		FindXMLNodeById(document, "index_map").style.zIndex = "32767";
		FindXMLNodeById(document, "Coordinate").style.zIndex = "32764";
	}
	if (check == "80%")
		FindXMLNodeById(document, ToolId).style.width = "0px";
}

function Collapse_All()
{
	var k = FindXMLNodesByClassName(document, "show");
	var l = k.length;
	for (var i = l - 1; i >= 0 ; i--)
	{
		if(k[i].ctype == "ShowClose")
			k[i].click();
	}
}

function Unfold_All()
{
	var k = FindXMLNodesByClassName(document, "show");
	var l = k.length;
	for (var i = l - 1; i >= 0 ; i--)
	{
		if(k[i].ctype == "ShowOpen")
			k[i].click();
	}
}

var ToolBarControl = function(pParentElem, pTrans)
{
	var StepHeight = 10;
	var m_pMapBase = null;
	m_pLevelBarBar = pParentElem.ownerDocument.createElement("div");
	m_pLevelBarBar.id = "tool";
	pParentElem.appendChild(m_pLevelBarBar);
	
	function ZoomLevel(lvl)
	{
		pTrans.putMapLevel(pTrans.getMapLevel() + lvl);
		pTrans.FitLevel();
		m_pMapBase.RefreshMap(true);
	}
	
	var HomeImg = pParentElem.ownerDocument.createElement("img");
	HomeImg.id = "Home"
	HomeImg.src = "images/PC_OtherTool/Navigate_01.png";
	m_pLevelBarBar.appendChild(HomeImg);
	
	AttachEvent(HomeImg, "click", function()
	{
		m_pMapBase.ZoomMapTo(m_pMapBase.getExtent());
		m_pMapBase.RefreshMap(true);
	}, false);
	
	var ZoomOutImg = pParentElem.ownerDocument.createElement("img");
	ZoomOutImg.id = "ZoomOut";
	ZoomOutImg.src = "images/PC_OtherTool/Navigate_02.png";
	m_pLevelBarBar.appendChild(ZoomOutImg);
	
	AttachEvent(ZoomOutImg, "click", function()
	{
		ZoomLevel(-1);
	}, false);
	
	var ZoomInImg = pParentElem.ownerDocument.createElement("img");
	ZoomInImg.id = "ZoomIn";
	ZoomInImg.src = "images/PC_OtherTool/Navigate_03.png";
	m_pLevelBarBar.appendChild(ZoomInImg);
	
	AttachEvent(ZoomInImg, "click", function()
	{
		ZoomLevel(1);
	}, false);
	
	var IndexmapImg = pParentElem.ownerDocument.createElement("img");
	IndexmapImg.id = "index_map";
	IndexmapImg.src = "images/PC_OtherTool/Index-map.png";
	IndexmapImg.checkactived = "unactived";
	IndexmapImg.tool = new IndexView(pTrans, new MapLayer("SuperGIS Server", "Agent.aspx"));
	pParentElem.appendChild(IndexmapImg);
	
	AttachEvent(IndexmapImg, "click", function()
	{
		if(IndexmapImg.checkactived == "unactived")
		{
			IndexmapImg.checkactived = "actived";
			IndexmapImg.src = "images/PC_OtherTool/32.png";
		}
		else if (IndexmapImg.checkactived == "actived")
		{
			IndexmapImg.checkactived = "unactived";
			IndexmapImg.src = "images/PC_OtherTool/Index-map.png";
		}
		IndexmapImg.tool.MapCommand("click", m_pMapBase, IndexmapImg);
	}, false);
	
	this.Initialize = function(pMapBase)
	{
		m_pMapBase = pMapBase;
	};
}
function MainToolbarControl(isFeatureService, useEdit, useCache)
{
	var toolbar = FindXMLNodeById(document, "ToolGroup");
	var toolname = ["Measure", "Print", "Geo-process", "Edit", "Find", "Bookmark", "Layers"];
	for (var i = 0 ; i < toolname.length ; i++)
	{
		if (toolname[i] == "Edit")
		{
			if (useEdit && !useCache)
			{
				var img = document.createElement("img");
				img.id = toolname[i];
				img.src = "images/PC_MainTool/" + toolname[i] + ".png";
				AttachEvent(img, "click", function () {
					Toolbuttonclick(this, this.id + "menu");
				});
				toolbar.appendChild(img);
			}
		}
		else if (toolname[i] == "Find")
		{
			if (isFeatureService)
			{
				var img = document.createElement("img");
				img.id = toolname[i];
				img.src = "images/PC_MainTool/" + toolname[i] + ".png";
				AttachEvent(img, "click", function () {
					Toolbuttonclick(this, this.id + "menu");
				});
				toolbar.appendChild(img);
			}
		}
		else
		{
			var img = document.createElement("img");
			img.id = toolname[i];
			img.src = "images/PC_MainTool/" + toolname[i] + ".png";
			AttachEvent(img, "click", function () {
				Toolbuttonclick(this, this.id + "menu");
			});
			toolbar.appendChild(img);
		}
	}
}
var MobileToolBarControl  = function(pParentElem, pTrans)
{
	var StepHeight = 10;
	var m_pMapBase = null;
	m_pLevelBarBar = pParentElem.ownerDocument.createElement("div");
	m_pLevelBarBar.id = "MobileLeftTool";
	pParentElem.appendChild(m_pLevelBarBar);
	
	function ZoomLevel(lvl)
	{
		pTrans.putMapLevel(pTrans.getMapLevel() + lvl);
		pTrans.FitLevel();
		m_pMapBase.RefreshMap(true);
	}
	
	var ZoomInImg = pParentElem.ownerDocument.createElement("img");
	ZoomInImg.id = "ZoomIn";
	ZoomInImg.src = "images/Mobile_OtherTool/Zoom-in.png";
	m_pLevelBarBar.appendChild(ZoomInImg);
	
	AttachEvent(ZoomInImg, "click", function()
	{
		ZoomLevel(1);
	}, false);
	
	var ZoomOutImg = pParentElem.ownerDocument.createElement("img");
	ZoomOutImg.id = "ZoomOut";
	ZoomOutImg.src = "images/Mobile_OtherTool/Zoom-out.png";
	m_pLevelBarBar.appendChild(ZoomOutImg);
	
	AttachEvent(ZoomOutImg, "click", function()
	{
		ZoomLevel(-1);
	}, false);
	
	var mobile_box = pParentElem.ownerDocument.createElement("div"); //Mobile Tooltipbox
	mobile_box.id = "mobilebox";
	mobile_box.className = "mobile_box";
	mobile_box.style.height = "0px";
	mobile_box.style.width = "100%";
	mobile_box.style.zIndex = "32767";
	mobile_box.style.position = "absolute";
	mobile_box.style.bottom = "0px";
	mobile_box.style.backgroundColor = "#FFF";
	pParentElem.appendChild(mobile_box);
	
	var mobile_tip = pParentElem.ownerDocument.createElement("div");
	mobile_tip.id = "mobiletip";
	mobile_tip.className = "mobile_tip";
	mobile_tip.style.height = "0px";
	mobile_tip.style.width = "100%";
	mobile_tip.style.zIndex = "32766";
	mobile_tip.style.position = "absolute";
	mobile_tip.style.bottom = "0px";
	mobile_tip.style.backgroundColor = "rgba(256, 256, 256, 0.2)";
	pParentElem.appendChild(mobile_tip);
	
	this.Initialize = function(pMapBase)
	{
		m_pMapBase = pMapBase;
	};
}

function MobileMainToolbarControl(isFeatureService, useEdit, useCache)
{
	var toolbar = FindXMLNodeById(document, "ToolGroup");
	var toolname = ["Measure", "Geo-process", "Edit", "Find", "Bookmark", "Layers"];
	var menu = FindXMLNodeById(document, "menu");
	var mNode = document.createElement("div");
	
	this.active = function()
	{
		toolbar.innerHTML = "";
		var mobiletool = document.createElement("img");
		mobiletool.src = "images/mobile_Tool.png";
		mobiletool.id = "mobile_Tool";
		mobiletool.style.display = "inline";
		AttachEvent(mobiletool, "click", function ()
		{
			var c = FindXMLNodeById(document, "E_Clear");
			if (c)
				c.click();
			if (gEdi.activechecked == "active")
			{
				var k = FindXMLNodeById(document, "Editmenu");
				var t = FindXMLNodeById(document, "mobiletip");
				k.style.width = "80%";
				k.style.zIndex = "32767";
				t.innerHTML = "";
				t.style.height = "0px";
				return;
			}
			if (gMea.activechecked == "active")
			{
				var k = FindXMLNodeById(document, "Measuremenu");
				var t = FindXMLNodeById(document, "mobiletip");
				gMapBase.infoWindow.hide();
				k.style.width = "80%";
				k.style.zIndex = "32767";
				t.innerHTML = "";
				t.style.height = "0px";
				return;
			}
			if (gQue.activechecked == "active")
			{
				var k = FindXMLNodeById(document, "Findmenu");
				var t = FindXMLNodeById(document, "mobiletip");
				gMapBase.infoWindow.hide();
				k.style.width = "80%";
				k.style.zIndex = "32767";
				t.innerHTML = "";
				t.style.height = "0px";
				return;
			}
			mNode.style.width = "80%";
			mNode.style.zIndex = "32767";
		});
		toolbar.appendChild(mobiletool);
	};
	
	mNode.id = "MobileToolmenu";
	mNode.className = "toolbar";
	mNode.style.width = "0px";
	mNode.style.height = "100%";
	
	menu.appendChild(mNode);
	
	var mNode_title = document.createElement("div");
	mNode_title.className = "toolbartitle";
	var mNode_title_h2 = document.createElement("h2");
	mNode_title_h2.innerHTML = "Tools";
	var mNode_title_bkimg = document.createElement("img");
	mNode_title_bkimg.src = "images/right-arrow-of-straight-lines.png";
	AttachEvent(mNode_title_bkimg, "click", function ()
	{
		mNode.style.width = "0px";
	});
	
	mNode_title.appendChild(mNode_title_h2);
	mNode_title.appendChild(mNode_title_bkimg);
	
	mNode.appendChild(mNode_title);
	
	var pNode = document.createElement("div");
	pNode.style.width = "100%";
	pNode.style.height = (document.body.clientHeight - headerHeight) + "px";
	pNode.style.overflow = "auto";
	mNode.appendChild(pNode);
	var k = toolname.length;
	for (var i = k - 1 ; i >= 0 ; i--)
	{
		if (toolname[i] == "Edit")
		{
			if (useEdit && !useCache)
			{
				var div = document.createElement("div");
				div.style.marginTop = "10%";
				div.style.width = "50%";
				div.style.float = "left";
				var img = document.createElement("img");
				img.style.float = "left";
				img.className = "tool_item";
				img.style.marginLeft = "30%";
				var label = document.createElement("label");
				label.style.marginTop = "5%";
				label.style.float = "left";
				label.className = "tool_item_title";
				label.style.minWidth = "100%";
				label.style.textAlign = "center";
				label.innerHTML = toolname[i];
				img.id = toolname[i];
				img.src = "images/Mobile_MainTool/" + toolname[i] + ".png";
				AttachEvent(img, "click", function ()
				{
					Toolbuttonclick(this, this.id + "menu");
				});
				var l = toolname[i].length;
				div.appendChild(img);
				div.appendChild(label);
				pNode.appendChild(div);
			}
		}
		else if (toolname[i] == "Find")
		{
			if (isFeatureService)
			{
				var div = document.createElement("div");
				div.style.marginTop = "10%";
				div.style.width = "50%";
				div.style.float = "left";
				var img = document.createElement("img");
				img.style.float = "left";
				img.className = "tool_item";
				img.style.marginLeft = "30%";
				var label = document.createElement("label");
				label.style.marginTop = "5%";
				label.style.float = "left";
				label.className = "tool_item_title";
				label.style.minWidth = "100%";
				label.style.textAlign = "center";
				label.innerHTML = toolname[i];
				img.id = toolname[i];
				img.src = "images/Mobile_MainTool/" + toolname[i] + ".png";
				AttachEvent(img, "click", function ()
				{
					Toolbuttonclick(this, this.id + "menu");
				});
				div.appendChild(img);
				div.appendChild(label);
				pNode.appendChild(div);
			}
		}
		else
		{
			var div = document.createElement("div");
			div.style.marginTop = "10%";
			div.style.width = "50%";
			div.style.float = "left";
			var img = document.createElement("img");
			img.style.float = "left";
			img.className = "tool_item";
			img.style.marginLeft = "30%";
			var label = document.createElement("label");
			label.style.float = "left";
			label.className = "tool_item_title";
			label.style.marginTop = "5%";
			label.style.minWidth = "100%";
			label.style.textAlign = "center";
			label.innerHTML = toolname[i];
			img.id = toolname[i];
			img.src = "images/Mobile_MainTool/" + toolname[i] + ".png";
			AttachEvent(img, "click", function ()
			{
				Toolbuttonclick(this, this.id + "menu");
			});
			div.appendChild(img);
			div.appendChild(label);
			pNode.appendChild(div);
		}
	}
}