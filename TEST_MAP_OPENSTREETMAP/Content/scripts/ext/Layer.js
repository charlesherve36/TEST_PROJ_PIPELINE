sg.layers = {};
sg.Layer = sg.Class.extend({
    title: "",
    name: "",
    extent: null,
    node: null,
    map: null,
    visible: true,
    initialize: function () {
        this.node = document.createElement("div");
        this.node.setAttribute("class", "sgContainer");
    },
    getNode: function () {
        return this.node;
    },
    putTitle: function (title) {
        this.title = title;
    },
    getTitle: function () {
        return this.title;
    },
    putName: function (name) {
        this.name = name;
    },

    getVisible: function () { return this.visible; },
    putVisible: function (newVal) {
        this.visible = newVal;
        if (this.node)
            this.node.style.visibility = (newVal ? "" : "hidden");
    },

    getName: function () {
        return this.name;
    },
    getMap: function () {
        return this.map;
    },

    RemoveSelf: function () {
    },
    UpdateElement: function () {
    },
    RebuildElement: function () {
    },
    Initialize: function (map) {
        this.map = map;
        this.hObj = map.getHObject();
        this.hObj.appendChild(this.node);
    }
});
sg.layers.Layer = sg.Layer;