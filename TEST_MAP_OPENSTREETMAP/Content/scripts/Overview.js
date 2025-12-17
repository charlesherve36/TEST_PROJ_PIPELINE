function Overview(pParentElem, pTargetMapBase, pTrans, WndWidth, WndHeight, diffScale)
{
	var m_pMapDiv;
	var m_pOverMapBase = null;
	var m_pIndexCuboid = null;
	this.FinalRelease = function()
	{
		pTargetMapBase.RemoveElement(this);
		
		if (m_pIndexCuboid && m_pIndexCuboid.FinalRelease)
			m_pIndexCuboid.FinalRelease();
		m_pIndexCuboid = null;
		
		if (m_pOverMapBase && m_pOverMapBase.FinalRelease)
			m_pOverMapBase.FinalRelease();
		m_pOverMapBase = null;
		
		if (m_pMapDiv)
			pParentElem.removeChild(m_pMapDiv);
		m_pMapDiv = null;
	};
	this.CenterXY = function()
	{
		return new MapPoint(m_pOverMapBase.getCenterX(), m_pOverMapBase.getCenterY());
	};
	this.SelectAreaHide = function()
	{
		m_IndexObj.style.visibility = "hidden";
	};
	this.SelectAreaShow = function()
	{
		m_IndexObj.style.visibility = "visible";
	};
	this.getTarget = function()
	{
		return pTargetMapBase;
	};
	this.getMapBase = function()
	{
		return m_pOverMapBase;
	};
	this.UpdateElement = function()
	{
		m_pIndexCuboid.UpdateElement();
	};
	this.RebuildElement = function()
	{
		if (m_pIndexCuboid != null)
			m_pIndexCuboid.RebuildElement();
		if (m_pOverMapBase != null)
		{
			var e_Scale = pTargetMapBase.getScale() / Math.pow(2, diffScale);
			m_pOverMapBase.MoveToAnimation(new MapPoint(pTargetMapBase.getCenterX(), pTargetMapBase.getCenterY()), e_Scale);
		}
	};
	function IndexCuboid(pOverview)
	{
		var pTargetMapBase = pOverview.getTarget();
		var pOverMapBase = pOverview.getMapBase();
		var m_bOverAction = false;
		var m_pMoveTool = new PanTool(false, false);
		var pOverNode = pOverMapBase.getHPackage();
		var m_IndexObj = pOverNode.ownerDocument.createElement("div");
		pOverNode.appendChild(m_IndexObj);
		m_IndexObj.style.position = "absolute";
		m_IndexObj.style.overflow = "hidden";
		m_IndexObj.style.width = "40px";
		m_IndexObj.style.height = "40px";
		m_IndexObj.style.left = "15px";
		m_IndexObj.style.top = "15px";
		m_IndexObj.style.border = "inset 2px blue";
		var hObj = m_IndexObj.ownerDocument.createElement("div");
		m_IndexObj.appendChild(hObj);
		hObj.style.filter = "Alpha(Opacity=15)";
		hObj.style.opacity = .15;
		hObj.style.MozOpacity = .15;
		hObj.style.MozUserSelect = "none";
		hObj.style.backgroundColor = "blue";
		hObj.style.width = "100%";
		hObj.style.height = "100%";
		var MouseCurX;
		var MouseCurY;
		
		var pMouseMove = function(tEvent)
		{
			var ox = tEvent.screenX - MouseCurX;
			var oy = tEvent.screenY - MouseCurY;
			MouseCurX = tEvent.screenX;
			MouseCurY = tEvent.screenY;
			pTargetMapBase.MoveMapTo(pTargetMapBase.getCenterX() + pOverMapBase.ToMapDistX(ox), pTargetMapBase.getCenterY() + pOverMapBase.ToMapDistY(oy));
			pTargetMapBase.RefreshMap(false);
		};
		var pMouseUp = FuncAdapter(this, function(tEvent)
		{
			DetachEvent(document.body, "mousemove", pMouseMove, true);
			DetachEvent(document.body, "mouseup", pMouseUp, false);
			pTargetMapBase.RefreshMap(true);
		});
		var pMouseDown = function(tEvent)
		{
			if (tEvent.preventDefault)
				tEvent.preventDefault();
			tEvent.returnValue = false;
			MouseCurX = tEvent.screenX;
			MouseCurY = tEvent.screenY;
			AttachEvent(document.body, "mousemove", pMouseMove, true);
			AttachEvent(document.body, "mouseup", pMouseUp, false);
		};
		AttachEvent(m_IndexObj, "mousedown", pMouseDown, false);
		pOverMapBase.SelectMapTool(m_pMoveTool);
		pOverMapBase.AddElement(this);
		this.FinalRelease = function()
		{
			pOverMapBase.RemoveElement(this);
			DetachEvent(m_IndexObj, "mousedown", pMouseDown, false);
			if (m_pMoveTool && m_pMoveTool.FinalRelease)
				m_pMoveTool.FinalRelease();
			m_pMoveTool = null;
			if (m_IndexObj)
				pOverNode.removeChild(m_IndexObj);
			m_IndexObj = null;
		};
		this.UpdateElement = function()
		{
			if (m_pMoveTool.IsMapAction())
			{
				if (m_bOverAction)
					return;
				m_bOverAction = true;
				LTc.X = parseInt(m_IndexObj.style.left) + parseInt(m_IndexObj.style.width) / 2;
				LTc.Y = parseInt(m_IndexObj.style.top) + parseInt(m_IndexObj.style.height) / 2;
				LT = pOverMapBase.ToMapPoint(LTc.X, LTc.Y);
				pTargetMapBase.MoveMapTo(LT.X, LT.Y);
				pTargetMapBase.RefreshMap(false);
				m_bOverAction = false;
			}
			else
			{
				var isAngle = pTargetMapBase.GetMapTool().isAngle;
				var onsetAngle = pTargetMapBase.onsetAngle;
				if (isAngle || onsetAngle)
				{
					var angle = pTargetMapBase.getAngle();
					var tstr = "rotate(" + angle + "deg)";
					m_IndexObj.style.transform = tstr;
					m_IndexObj.style["-webkit-transform"] = tstr;
					m_IndexObj.style["-ms-transform"] = tstr;
				}
				else
				{
					var LT = pTargetMapBase.ToMapPoint(0, 0);
					var RB = pTargetMapBase.ToMapPoint(pTargetMapBase.getClientWidth(), pTargetMapBase.getClientHeight());
					LTc = pOverMapBase.FromMapPoint(LT.X, LT.Y);
					RBc = pOverMapBase.FromMapPoint(RB.X, RB.Y);
					m_IndexObj.style.left = LTc.X + "px";
					m_IndexObj.style.top = LTc.Y + "px";
					m_IndexObj.style.width = RBc.X - LTc.X + "px";
					m_IndexObj.style.height = RBc.Y - LTc.Y + "px";
				}
			}
		};
		this.RebuildElement = function()
		{
			if (m_pMoveTool.IsMapAction())
			{
				if (m_bOverAction)
					return;
				m_bOverAction = true;
				pTargetMapBase.RefreshMap(true);
				m_bOverAction = false;
			}
		};
	}
	var m_pTrans = new ScaleTransformation(1);
	m_pTrans.putBaseScaleX(pTrans.getBaseScaleX());
	m_pTrans.putBaseScaleY(pTrans.getBaseScaleY());
	m_pMapDiv = pParentElem.ownerDocument.createElement("div");
	pParentElem.appendChild(m_pMapDiv);
	m_pMapDiv.style.position = "relative";
	m_pMapDiv.style.borderColor = "#797979";
	m_pMapDiv.style.overflow = "hidden";
	m_pMapDiv.style.width = WndWidth;
	m_pMapDiv.style.height = WndHeight;
	m_pOverMapBase = new MapBase(m_pMapDiv, m_pTrans, "0px", "0px", "100%", "100%");
	m_pOverMapBase.MoveMapTo(pTargetMapBase.getCenterX(), pTargetMapBase.getCenterY());
	m_pIndexCuboid = new IndexCuboid(this);
	pTargetMapBase.AddElement(this);
	this.RebuildElement();
}
;