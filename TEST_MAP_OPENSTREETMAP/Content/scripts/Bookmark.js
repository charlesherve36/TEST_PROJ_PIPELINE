function MapBookmark(parentNode, pMapBase)
{
	var pThis = this;
	var bkNode = null;
	var m_Items = new Array;
	var mobile = CheckDevice();
	
	var mNode = document.createElement("div");
	mNode.id = "Bookmarkmenu";
	mNode.className = "toolbar";
	parentNode.appendChild(mNode);
	
	var mNode_hrNode = document.createElement("hr");
	mNode.appendChild(mNode_hrNode);
	
	var mNode_title = document.createElement("div");
	mNode_title.className = "toolbartitle";
	var mNode_title_h2 = document.createElement("h2");
	mNode_title_h2.innerHTML = "Bookmark";
	var mNode_title_bkimg = document.createElement("img");
	mNode_title_bkimg.src = "images/right-arrow-of-straight-lines.png";
	AttachEvent(mNode_title_bkimg, "click", function ()
	{
		mNode.style.width = "0px";
		if (!mobile)
			FindXMLNodeById(document, "Coordinate").style.zIndex = "32767";
	});
	
	mNode_title.appendChild(mNode_title_h2);
	mNode_title.appendChild(mNode_title_bkimg);
	
	mNode.appendChild(mNode_title);
	
	bkNode = document.createElement("div");
	var itemsNode = document.createElement("div");
	var pText = document.createElement("input");
	pText.type = "text";

	pText.placeholder = "Name";
	pBtn = document.createElement("img");
	pBtn.src = "images/PC_OtherTool/Add.png";
	
	bkNode.appendChild(itemsNode);
	mNode.appendChild(pText);
	mNode.appendChild(pBtn);
	mNode.appendChild(bkNode);
	
	if (!mobile)
	{
		mNode.style.height = (document.body.clientHeight - headerHeight) + "px";
		mNode_hrNode.style.position = "absolute";
		mNode_hrNode.style.bottom = "30px";
		mNode_hrNode.style.width = "100%";
		bkNode.style.width = "100%";
		bkNode.style.overflow = "auto";
		bkNode.style.height = (document.body.clientHeight - headerHeight - 90) + "px";
		itemsNode.style.border = "0px";
		itemsNode.style.width = "100%";
		itemsNode.style.fontSize = "12px";
		pText.style.width = "240px";
		pText.style.bottom = "10px";
		pText.style.left = "10px";
		pText.style.position = "absolute";
		pBtn.style.bottom = "10px";
		pBtn.style.left = "260px";
		pBtn.style.position = "absolute";
	}
	else
	{
		mNode.style.height = "100%";
		mNode_hrNode.style.position = "absolute";
		mNode_hrNode.style.bottom = "5%";
		mNode_hrNode.style.width = "100%";
		bkNode.style.width = "100%";
		bkNode.style.overflow = "auto";
		bkNode.style.height = (document.body.clientHeight - (document.body.clientHeight * 0.1) - (document.body.clientHeight * 0.06)) + "px";
		itemsNode.style.border = "0px";
		itemsNode.style.width = "100%";
		itemsNode.style.height = "100%";
		pText.style.width = "80%";
		pText.style.fontSize = "28pt";
		pText.style.bottom = "10px";
		pText.style.left = "10px";
		pText.style.position = "absolute";
		pBtn.style.bottom = "0.9%";
		pBtn.style.left = "90%";
		pBtn.style.width = "8%";
		pBtn.style.height = "4%";
		pBtn.style.position = "absolute";
	}
	
	AttachEvent(pBtn, "click", function()
	{
		if (pThis.AddBookmark(pText.value, new MapPoint(pMapBase.getCenterX(), pMapBase.getCenterY()), pMapBase.getScale()))
		{
			pText.value = "";
			pText.focus();
		}
	}, false);
	
	this.getBookmarkCount = function()
	{
		return m_Items.length;
	};
	
	this.getBookmark = function(nIndex)
	{
		return m_Items[nIndex];
	};
	
	this.AddBookmark = function(sName, ptCenter, dScale)
	{
		if (sName == null || sName == "")
			return false;
		
		for (var i = 0 ; i < m_Items.length ; i++)
		{
			if (m_Items[i].Name == sName)
				return false;
		}
		m_Items.push(new MapBookmarkItem(itemsNode, this, sName, ptCenter, dScale, m_Items.length));
		return true;
	};
	
	this.RemoveBookmark = function(pItm)
	{
		for (var i = 0;i < m_Items.length;i++)
		{
			if (m_Items[i] == pItm) 
			{
				m_Items[i].FinalRelease();
				itemsNode.removeChild(m_Items[i].node);
				m_Items.splice(i, 1);
				return true;
			}
		}
		return false;
	};
	
	this.LocateBookmark = function(pItm) 
	{
		pMapBase.MoveMapTo(pItm.Center.X, pItm.Center.Y);
		pMapBase.putScale(pItm.Scale);
		pMapBase.RefreshMap(true);
	};
}

function MapBookmarkItem(pParentElem, pMapBookmark, sName, ptCenter, dScale, idx)
{
	var pThis = this;
	function LocateB()
	{
		pMapBookmark.LocateBookmark(pThis);
	}
	function RemoveB()
	{
		pMapBookmark.RemoveBookmark(pThis);
	}
	this.Center = ptCenter;
	this.Scale = dScale;
	this.Name = sName;
	var node = document.createElement("div");
	node.className  = "bookmarkitem";
	this.node = node;
	var titleSpan = document.createElement("label");
	titleSpan.innerHTML = sName;
	titleSpan.title = sName;
	AttachEvent(titleSpan, "click", LocateB, false);
	
	var remove_img = document.createElement("img");
	remove_img.src = "images/PC_OtherTool/Trash.png";
	remove_img.title = "Remove this bookmark";
	AttachEvent(remove_img, "click", RemoveB, false);
	
	if (!mobile)
	{
		node.style.width = "100%";
		node.style.height = "40px"; 
		node.style.float = "left";
		titleSpan.style.fontSize = "18px";
		titleSpan.style.marginTop = "10px";
		titleSpan.style.marginLeft = "20px";
		titleSpan.style.float = "left";
		titleSpan.style.width = "230px";
		titleSpan.style.overflow = "hidden";
		remove_img.style.marginTop = "10px";
		remove_img.style.marginRight = "10px";
	}
	else
	{
		node.style.width = "100%";
		node.style.height = "8%";
		node.style.float = "left";
		titleSpan.style.fontSize = "45pt";
		titleSpan.style.marginTop = "2%";
		titleSpan.style.marginLeft = "3%";
		titleSpan.style.float = "left";
		titleSpan.style.width = "70%";
		titleSpan.style.overflow = "hidden";
		remove_img.style.marginTop = "3%";
		remove_img.style.float = "right";
		remove_img.style.marginRight = "10px";
		remove_img.style.width = "8%";
	}
	
	node.appendChild(titleSpan);
	node.appendChild(remove_img);
	pParentElem.appendChild(node);
	this.FinalRelease = function()
	{
		DetachEvent(titleSpan, "click", LocateB, false);
		DetachEvent(remove_img, "click", RemoveB, false);
	};
};

