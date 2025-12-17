sg.request = (function () {


    var request = {};
    var form = {};
    var ifCount = 0;

    var createForm = function (options) {
        var hForm = document.createElement("form");
        hForm.setAttribute("method", options.method ? options.method : "POST");
        var enc = "multipart/form-data";
        hForm.setAttribute("enctype", enc);
        hForm.setAttribute("encoding", enc);
        for (var tag in options.data) {
            var dataInput = document.createElement("input");
            dataInput.type = "hidden";
            dataInput.name = tag;
            dataInput.value = options.data[tag];
            hForm.appendChild(dataInput);
        }
        var submitInput = document.createElement("input");
        submitInput.type = "submit";
        hForm.appendChild(submitInput);
        document.body.appendChild(hForm);
        return hForm;
    }

    var iframe = function (url, options) {
        var iframeId = "sgIFrame" + ifCount;
        var iframe = document.createElement("iframe");
        iframe.setAttribute("id", iframeId);
        iframe.setAttribute("name", iframeId);
        iframe.setAttribute("width", "0");
        iframe.setAttribute("height", "0");
        iframe.setAttribute("border", "0");
        iframe.setAttribute("style", "width: 0; height: 0; border: none;");
        var targetForm = options.form ? options.form : createForm(options);
        document.body.appendChild(iframe);
        //targetForm.parentNode.appendChild(iframe);
        //window.frames[iframeId].name = iframeId;
        var tIFrame = document.getElementById(iframeId);

        var eventHandler = function () {
            if (tIFrame.detachEvent) tIFrame.detachEvent("onload", eventHandler);
            else tIFrame.removeEventListener("load", eventHandler, false);
            if (tIFrame.contentDocument) {
                content = tIFrame.contentDocument.body.innerHTML;
            } else if (tIFrame.contentWindow) {
                content = tIFrame.contentWindow.document.body.innerHTML;
            } else if (tIFrame.document) {
                content = tIFrame.document.body.innerHTML;
            }
            if (options.callback)
                options.callback.call(this, JSON.parse(content));

            tIFrame.parentNode.removeChild(tIFrame);
            //setTimeout('tIFrame.parentNode.removeChild(tIFrame)', 250);
        }

        if (tIFrame.addEventListener) tIFrame.addEventListener("load", eventHandler, true);
        if (tIFrame.attachEvent) tIFrame.attachEvent("onload", eventHandler);
        targetForm.setAttribute("target", iframeId);
        targetForm.setAttribute("action", url);
        //form.setAttribute("method", "post");
        //form.setAttribute("enctype", "multipart/form-data");
        //form.setAttribute("encoding", "multipart/form-data");
        targetForm.submit();
        ifCount++;
    }

    request.iframe = iframe;


    var getJSON = function (url, success, proxy, failed) {
        var iev = DeviceTest();
        var tempFunc = "sn" + sg.ajaxCount__;
        var wrapper = function () {
            success.apply(this, arguments);
            delete sg.request.getJSON[tempFunc];
        };
        sg.request.getJSON[tempFunc] = wrapper;
        if (proxy)
            url = addParam(proxy, 'serv', encodeURIComponent(url));
        url = addParam(url, "callback", encodeURIComponent("sg.request.getJSON['" + tempFunc + "']"));
        var head = document.getElementsByTagName("head");
        if (head.length == 0)
            return;
        var script = document.createElement('script');
        script.type = 'text/javascript';
        if (iev == "MSIE") {
            script.onreadystatechange = function () {
                if (!this.readyState || this.readyState === "loaded" || this.readyState === "complete") {
                    this.parentNode.removeChild(script);
                    script = undefined;
                }
            };
        }
        else {
            script.onload = function () {
                this.parentNode.removeChild(script);
                script = undefined;
            };
        }

        script.onerror = function () {
            if (failed) {
                failed.call(this);
            }

            this.parentNode.removeChild(script);
            script = undefined;
        };

        sg.ajaxCount__++;
        script.src = url;
        head[0].appendChild(script);
    };

    request.getJSON = getJSON;

    return request;
})();