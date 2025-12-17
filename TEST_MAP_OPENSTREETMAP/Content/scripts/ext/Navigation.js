function Navigation(bAllowDblClick, bAllowWheel) {
    var MouseCurX;
    var MouseCurY;
    var m_bMapAction = false;

    var Touch1;
    var Touch2;
    var m_bTouchAction = false;

    var TouchDoubleTap;
    var firstClick = false;
    var secondClick = false;
    var tapTimer = null;


    var TouchMapCenter;
    var TouchScrCenter;
    var TouchScrLength;
    var TouchCellSizeX;
    var TouchCellSizeY;
    var TouchMapScale;

    var m_bMultiTouch = false;


    var LastMapCenter;
    var LastMapScale;
    var m_bMultiTouching = false;

    var tWheelTimer = null

    this.ExitMapEvent = null;

    this.IsMapAction = function () { return m_bMapAction; };
    this.InitMapEvent = function (pMapBase) {
        var hObj = pMapBase.getContainer();

        var touches = [], changedTouches = [];


        var waitDoubleTap = function (t) {
            tapTimer = setTimeout(function () { firstClick = false; }, t);
        }


        var isNearest = function (pt1, pt2, dist) {
            var d = 20;
            if (dist)
                d = dist;
            if ((Math.abs(pt1.X - pt2.X) <= d) && (Math.abs(pt1.Y - pt2.Y) <= d))
                return true;
            return false;
        }


        var getTouchScreenValue = function (pt1, pt2) {
            var pos1 = pMapBase.getCursorPosition(pt1);
            var pos2 = pMapBase.getCursorPosition(pt2);
            var scx = parseFloat((pos1.X + pos2.X) / 2.0);
            var scy = parseFloat((pos1.Y + pos2.Y) / 2.0);
            var len = Math.sqrt((pos1.X - pos2.X) * (pos1.X - pos2.X) + (pos1.Y - pos2.Y) * (pos1.Y - pos2.Y));
            return ({ scrCenter: { X: scx, Y: scy }, length: len });
        }

        var getTouchValue = function (pt1, pt2) {
            var val = getTouchScreenValue(pt1, pt2);
            var center = val.scrCenter;
            var len = val.length;
            var map = pMapBase.ToMapPoint(center.X, center.Y);
            return ({ mapCenter: map, scrCenter: center, length: len });
        }


        var pTouchStart = function (evt) {
            evt.preventDefault();
            touches = evt.touches;

            var t = touches[0];
            if (firstClick == true) {
                var dummy = { X: touches[0].clientX, Y: touches[0].clientY };
                if (isNearest(dummy, Touch1) == true) {
                    secondClick = true;
                    firstClick = false;
                    TouchDoubleTap = t;
                }
            }
            Touch1 = { X: t.clientX, Y: t.clientY };
            if (touches.length > 1) {
                var t2 = touches[1];
                var val = getTouchValue(t, t2);
                TouchMapCenter = val.mapCenter;
                TouchScrCenter = val.scrCenter;
                TouchScrLength = val.length;
                TouchCellSizeX = pMapBase.getCellSizeX();
                TouchCellSizeY = pMapBase.getCellSizeY();
                TouchMapScale = pMapBase.getScale();
                m_bMultiTouch = true;
                Touch2 = { X: t2.clientX, Y: t2.clientY };
            }
            m_bTouchAction = true;
        }

        var pTouchMove = function (evt) {
            evt.preventDefault();
            touches = evt.touches;
            changedTouches = evt.changedTouches;
            var t = touches[0];
            var ox = t.clientX - Touch1.X;
            var oy = t.clientY - Touch1.Y;

            if (touches.length > 1) {
                if (m_bMultiTouching) return;
                m_bMultiTouching = true;

                var t2 = touches[1];
                if (m_bMultiTouch) {
                    var val = getTouchScreenValue(t, t2);
                    var cpt = val.scrCenter;
                    if (!isNearest(cpt, TouchScrCenter, 5)) {
                        var new_length = val.length;
                        var ratio = parseFloat(new_length / TouchScrLength);

                        var dX = (pMapBase.getClientWidth() / 2) - cpt.X;
                        var dY = (pMapBase.getClientHeight() / 2) - cpt.Y;

                        var center = new MapPoint(
                            TouchMapCenter.X + (dX * TouchCellSizeX / ratio),
                            TouchMapCenter.Y + (dY * TouchCellSizeY / ratio));

                        LastMapCenter = new MapPoint(center.X, center.Y);
                        LastMapScale = TouchMapScale * ratio;

                        pMapBase.putScale(LastMapScale);
                        pMapBase.putCenterX(LastMapCenter.X);
                        pMapBase.putCenterY(LastMapCenter.Y);
                        pMapBase.RefreshMap(false);
                    }
                }
                Touch2 = { X: t2.clientX, Y: t2.clientY };
                m_bMultiTouching = false;
            }
            else {
                Touch1 = { X: t.clientX, Y: t.clientY };
                if (m_bTouchAction) {
                    pMapBase.MoveMapTo(pMapBase.getCenterX() - pMapBase.ToMapDistX(ox), pMapBase.getCenterY() - pMapBase.ToMapDistY(oy));
                    pMapBase.RefreshMap(false);
                }
            }
        }

        var pTouchEnd = function (evt) {
            evt.preventDefault();
            touches = evt.touches;
            changedTouches = evt.changedTouches;

            if (secondClick == true) {
                secondClick = false;
                pDblClick(TouchDoubleTap);
            }
            else {
                if (LastMapCenter != null && LastMapScale != null) {
                    pMapBase.putScale(LastMapScale);
                    pMapBase.putCenterX(LastMapCenter.X);
                    pMapBase.putCenterY(LastMapCenter.Y);
                }
                pMapBase.RefreshMap(true);
                LastMapCenter = null;
                LastMapScale = null;
                m_bTouchAction = false;
                m_bMultiTouch = false;

                firstClick = true;
                waitDoubleTap(500);
            }
        }

        var pTouchCancel = function (evt) {
            evt.preventDefault();
            touches = [];
            changedTouches = [];
            pMapBase.RefreshMap(true);

            m_bTouchAction = false;
        }

        var pMouseMove = function (tEvent) {
            var ox = tEvent.screenX - MouseCurX;
            var oy = tEvent.screenY - MouseCurY;

            MouseCurX = tEvent.screenX;
            MouseCurY = tEvent.screenY;

            pMapBase.MoveMapTo(pMapBase.getCenterX() - pMapBase.ToMapDistX(ox), pMapBase.getCenterY() - pMapBase.ToMapDistY(oy));
            pMapBase.RefreshMap(false);
        }

        var pMouseUp = function (tEvent) {
            DetachEvent(hObj, "mousemove", pMouseMove, true);
            DetachEvent(hObj, "mouseup", pMouseUp, true);

            pMapBase.RefreshMap(true);

            m_bMapAction = false;
        }

        var pMouseDown = function (tEvent) {
            if (tEvent.preventDefault) tEvent.preventDefault();
            tEvent.returnValue = false;
            m_bMapAction = true;
            MouseCurX = tEvent.screenX;
            MouseCurY = tEvent.screenY;

            AttachEvent(hObj, "mouseup", pMouseUp, true);
            AttachEvent(hObj, "mousemove", pMouseMove, true);
        }

        var pDblClick = function (tEvent) {
            if (!bAllowDblClick)
                return;

            m_bMapAction = true;
            var OffsetPt2 = pMapBase.getCursorPosition(tEvent);
            var cpt = pMapBase.ToMapPoint(OffsetPt2.X, OffsetPt2.Y);
            var FinalLevel = pMapBase.getScale();
            var nD = 1;
            var s = 1;

            var pTrans = pMapBase.getTransformation();
            if (pTrans != null && pTrans.getLevelScale != null && pTrans.getMapLevel != null)
                s = pTrans.getLevelScale(pTrans.getMapLevel() + nD) / FinalLevel;
            else
                s = Math.pow(2, nD);
            FinalLevel *= s;
            cpt = new MapPoint((pMapBase.getCenterX() - cpt.X) / s + cpt.X,
       (pMapBase.getCenterY() - cpt.Y) / s + cpt.Y);

            pMapBase.MoveToAnimation(cpt, FinalLevel, function () { m_bMapAction = false; });
        }

        var pWheelFunc = function (tEvent) {
            if (!bAllowWheel)
                return;
            m_bMapAction = true;
            var OffsetPt2 = pMapBase.getCursorPosition(tEvent);
            var cpt = pMapBase.ToMapPoint(OffsetPt2.X, OffsetPt2.Y);
            var FinalLevel = pMapBase.getScale();
            var nDelta = tEvent.wheelDelta ? tEvent.wheelDelta : -tEvent.detail;
            var nD = 0;
            if (nDelta > 0)
                nD = 1;
            else if (nDelta < 0)
                nD = -1
            var s = 1;

            var pTrans = pMapBase.getTransformation();
            if (pTrans != null && pTrans.getLevelScale != null && pTrans.getMapLevel != null)
                s = pTrans.getLevelScale(pTrans.getMapLevel() + nD) / FinalLevel;
            else
                s = Math.pow(2, nD);
            FinalLevel *= s;
            cpt = new MapPoint((pMapBase.getCenterX() - cpt.X) / s + cpt.X,
       (pMapBase.getCenterY() - cpt.Y) / s + cpt.Y);

            pMapBase.MoveToAnimation(cpt, FinalLevel, function () { m_bMapAction = false; });
        }

        this.ExitMapEvent = function () {
            if (bAllowWheel)
                DetachEvent(hObj, "mousewheel", pWheelFunc, false);
            DetachEvent(hObj, "mousedown", pMouseDown, false);
            if (bAllowDblClick)
                DetachEvent(hObj, "dblclick", pDblClick, false);


            DetachEvent(hObj, "touchstart", pTouchStart, false);
            DetachEvent(hObj, "touchend", pTouchEnd, false);
            DetachEvent(hObj, "touchcancel", pTouchCancel, false);
            DetachEvent(hObj, "touchleave", pTouchEnd, false);
            DetachEvent(hObj, "touchmove", pTouchMove, false);
        }

        AttachEvent(hObj, "mousedown", pMouseDown, false);
        if (bAllowDblClick)
            AttachEvent(hObj, "dblclick", pDblClick, false);
        if (bAllowWheel) //????u????
            AttachEvent(hObj, "mousewheel", pWheelFunc, false);


        AttachEvent(hObj, "touchstart", pTouchStart, false);
        AttachEvent(hObj, "touchend", pTouchEnd, false);
        AttachEvent(hObj, "touchcancel", pTouchCancel, false);
        AttachEvent(hObj, "touchleave", pTouchEnd, false);
        AttachEvent(hObj, "touchmove", pTouchMove, false);
    }
}
function PanTool_bak(bAllowDblClick, bAllowWheel) {
    var MouseCurX;
    var MouseCurY;
    var m_bMapAction = false;
    var tWheelTimer = null
    this.ExitMapEvent = null;

    this.IsMapAction = function () { return m_bMapAction; };
    this.InitMapEvent = function (pMapBase) {
        var hObj = pMapBase.getHPackage();
        var pMouseMove = function (tEvent) {
            var ox = tEvent.screenX - MouseCurX;
            var oy = tEvent.screenY - MouseCurY;

            MouseCurX = tEvent.screenX;
            MouseCurY = tEvent.screenY;

            pMapBase.MoveMapTo(pMapBase.getCenterX() - pMapBase.ToMapDistX(ox), pMapBase.getCenterY() - pMapBase.ToMapDistY(oy));
            pMapBase.RefreshMap(false);
        }

        var pMouseUp = function (tEvent) {

            DetachEvent(hObj, "mousemove", pMouseMove, true);
            DetachEvent(hObj, "mouseup", pMouseUp, true);

            pMapBase.RefreshMap(true);

            m_bMapAction = false;
        }

        var pMouseDown = function (tEvent) {
            m_bMapAction = true;
            MouseCurX = tEvent.screenX;
            MouseCurY = tEvent.screenY;

            AttachEvent(hObj, "mouseup", pMouseUp, true);
            AttachEvent(hObj, "mousemove", pMouseMove, true);

        }

        var pDblClick = function (tEvent) {
            if (!bAllowDblClick)
                return;

            m_bMapAction = true;
            var OffsetPt2 = pMapBase.getCursorPosition(tEvent);
            var cpt = pMapBase.ToMapPoint(OffsetPt2.X, OffsetPt2.Y);
            pMapBase.MoveToAnimation(cpt, pMapBase.getScale(), function () { m_bMapAction = false; });
        }
        var pWheelFunc = function (tEvent) {
            if (!bAllowWheel)
                return;
            m_bMapAction = true;
            var OffsetPt2 = pMapBase.getCursorPosition(tEvent);
            var cpt = pMapBase.ToMapPoint(OffsetPt2.X, OffsetPt2.Y);
            var FinalLevel = pMapBase.getScale();
            var nDelta = tEvent.wheelDelta ? tEvent.wheelDelta : -tEvent.detail;
            var nD = 0;
            if (nDelta > 0)//���e�u
                nD = 1;
            else if (nDelta < 0) //����u
                nD = -1
            var s = 1;

            var pTrans = pMapBase.getTransformation();
            if (pTrans != null && pTrans.getLevelScale != null && pTrans.getMapLevel != null)
                s = pTrans.getLevelScale(pTrans.getMapLevel() + nD) / FinalLevel;
            else
                s = Math.pow(2, nD);
            FinalLevel *= s;
            cpt = new MapPoint((pMapBase.getCenterX() - cpt.X) / s + cpt.X,
							(pMapBase.getCenterY() - cpt.Y) / s + cpt.Y);
            //if (FinalLevel < 0 || FinalLevel > pMapBase.getMapMaxLevel())
            //	return;
            pMapBase.MoveToAnimation(cpt, FinalLevel, function () { m_bMapAction = false; });
        }

        this.ExitMapEvent = function () {
            if (bAllowWheel)
                DetachEvent(hObj, "mousewheel", pWheelFunc, false);
            DetachEvent(hObj, "mousedown", pMouseDown, false);
            if (bAllowDblClick)
                DetachEvent(hObj, "dblclick", pDblClick, false);
        }
        PreventDefault(hObj, 'mousedown');
        AttachEvent(hObj, "mousedown", pMouseDown, false);
        if (bAllowDblClick)
            AttachEvent(hObj, "dblclick", pDblClick, false);
        if (bAllowWheel) //�ƹ��u��ƥ�
            AttachEvent(hObj, "mousewheel", pWheelFunc, false);
    }
}