(function () {
    sg.InfoTemplate = sg.Class.extend({
        'initialize': function (title, content) {
            this.title = title ? title : "Info";
            this.content = content ? content : "";
        },
        'setContent': function (content) {
            this.content = content;
        },
        'setTitle': function (title) {
            this.title = title;
        }
    })

    sg.InfoWindowBase = sg.Class.extend({
        "domNode": null,
        "isShowing": false,
        "setMap": function (map) {
            this.map = map;
        },
        "setTitle": function (title) {
            this.title = title;
        },
        "setContent": function (content) {
            this.content = content;
        },
        "show": function (location) {
        },
        "hide": function () {
        },
        "resize": function (width, height) {
        },
        "unsetMap": function () {
            if (this.map === map)
                this.map = null;
        },
        "events": ["hide", "show"]
    })

    sg.InfoWindow = sg.InfoWindowBase.extend({
        "initialize": function (params, parent) {

            if (!parent)
                return;

            if (params) {
                ;
            }
            var that = this;

            this.domNode = parent.ownerDocument.createElement("div");
            parent.appendChild(this.domNode);
            this.domNode.className = "sgInfoWindow";

            this.closeNode = document.createElement('div');
            this.closeNode.className = "close";
            this.closeNode.innerHTML = '⨯';
            AttachEvent(this.closeNode, "click", function () { that.hide(); });


            this.titleNode = document.createElement('div');
            this.titleNode.className = "title";
            this.titleNode.style.width = "180px";
            this.titleNode.innerHTML = "Graphic Info";


            this.contentNode = document.createElement('div');
            this.contentNode.className = "content";

            this.contentNode.style.width = "180px";
            this.contentNode.innerHTML = " ";


            this.domNode.style.display = "none";

            this.isShowing = false;
            this.domNode.appendChild(this.titleNode);
            this.domNode.appendChild(this.contentNode);
            this.domNode.appendChild(this.closeNode);

        },
        "move": function (point) {
            if (!point instanceof sg.geometry.Point)
                return;
            this.location = point;
            this.update();
        },
        "setMap": function (map) {
            this.map = map;
        },
        "setTitle": function (title) {
            this.title = title;
            if (this.titleNode) {
                this.titleNode.innerHTML = this.title;
            }
        },
        "setContent": function (content) {
            this.content = content;
            if (this.contentNode) {
                this.contentNode.innerHTML = this.content;
            }
        },
        "show": function (location) {
            if (this.domNode)
                this.domNode.style.display = "";
            this.location = location;
            this.isShowing = true;
            this.update();
            this.trigger("show", this);
        },
        "hide": function () {
            if (this.domNode)
                this.domNode.style.display = "none";
            this.isShowing = false;
            this.trigger("hide", this);
        },
        "resize": function (width, height) {
            if (!this.domNode)
                return;
            this.titleNode.style.width = width + "px";
            this.contentNode.style.width = width + "px";
            //this.titleNode.style.height = height + "px";

            if (height == "auto") {
                this.contentNode.style.overflow = "auto";
                this.contentNode.style.height = "auto";
            }
            else {
                this.contentNode.style.overflow = "hidden";
                this.contentNode.style.height = height + "px";
            }
        },
        "update": function () {
            if (!this.map || !this.location || !this.isShowing)
                return;

            var clientHeight = this.map.getClientHeight()
            if (this.contentNode.offsetHeight >= clientHeight)
                this.contentNode.style.height = clientHeight / 1.5;
            var pt = this.map.FromMapPoint(this.location.x, this.location.y);
            this.domNode.style.left = pt.X - (this.domNode.offsetWidth / 2) + "px";
            this.domNode.style.top = pt.Y - this.domNode.offsetHeight - 16 + "px";
        }
    })
})()
