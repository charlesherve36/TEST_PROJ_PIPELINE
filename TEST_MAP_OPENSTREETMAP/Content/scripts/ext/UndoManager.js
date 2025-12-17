(function () {
    sg.UndoManager = sg.Class.extend({
        canUndo: false,
        canRedo: false,
        length: 0,
        position: 0,
        initialize: function (options) {
            this.operations = [];
            this.iter = 0;
            if (options) {
                if (typeof (options.maxOperation) == "number")
                    this.maxOperation = options.maxOperation;
            }
        },
        add: function (operation) {
            if (operation instanceof sg.OperationBase) {
                this.operations.push(operation);
                this.iter = this.operations.length - 1;
                this.updateOpState_();
                this.trigger("add");
                this.trigger("change");
            }
        },
        clearRedo: function () {
            this.iter = this.operations.length - 1;
            this.updateOpState_();
        },
        clearUndo: function () {
            this.iter = 0;
            this.updateOpState_();

        },
        destroy: function () {
            this.operations = null;
            this.iter = -1;
        },
        get: function (operationId) {
            return this.operations[operationId];
        },
        peekRedo: function () {
            return this.operations[this.iter + 1];
        },
        peekundo: function () {
            return this.operations[this.iter];
        },
        redo: function () {
            if (this.canRedo) {
                this.iter++;
                this.operations[this.iter].performRedo();

                this.trigger("redo");
                this.trigger("change");
            }
            this.updateOpState_();

        },
        remove: function (id) {
            this.operations.splice(id, 1);
        },
        updateOpState_: function () {
            var opLength = this.operations.length;
            this.canRedo = opLength > 0 && this.iter < opLength - 1;
            this.canUndo = opLength > 0 && this.iter >= 0;
        },
        undo: function () {
            if (this.canUndo) {
                this.operations[this.iter].performUndo();
                this.iter--;

                this.trigger("undo");
                this.trigger("change");
            }
            this.updateOpState_();
        },
        events: ["undo", "redo", "change", "add"]
    });
})();