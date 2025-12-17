sg.request = function()
{
	var request = {};
	var form = {};
	var ifCount = 0;
	
	var createForm = function(options)
	{
		var hForm = document.createElement("form");
		hForm.setAttribute("method", options.method ? options.method : "POST");
		var enc = "multipart/form-data";
		hForm.setAttribute("enctype", enc);
		hForm.setAttribute("encoding", enc);
		
		for (var tag in options.data)
		{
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
	};
	var iframe = function(url, options)
	{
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
		var tIFrame = document.getElementById(iframeId);
		var eventHandler = function()
		{
			if (tIFrame.detachEvent)
				tIFrame.detachEvent("onload", eventHandler);
			else
				tIFrame.removeEventListener("load", eventHandler, false);
				
			if (tIFrame.contentDocument)
				content = tIFrame.contentDocument.body.innerHTML;
			else if (tIFrame.contentWindow)
				content = tIFrame.contentWindow.document.body.innerHTML;
			else if (tIFrame.document)
				content = tIFrame.document.body.innerHTML;
				
			if (options.callback)
				options.callback.call(this, JSON.parse(content));
			tIFrame.parentNode.removeChild(tIFrame);
		};
		if (tIFrame.addEventListener)
			tIFrame.addEventListener("load", eventHandler, true);
		if (tIFrame.attachEvent)
			tIFrame.attachEvent("onload", eventHandler);
		
		targetForm.setAttribute("target", iframeId);
		targetForm.setAttribute("action", url);
		targetForm.submit();
		ifCount++;
	};
	request.iframe = iframe;
	var addParam = function(url, name, value)
	{
		if (url.indexOf("?") >= 0)
			return url + "&" + name + "=" + value;
		else
			return url + "?" + name + "=" + value;
	};
	var getJSON = function(url, success, proxy, failed)
	{
		var iev = DeviceTest();
		
		if (typeof request.ajaxCount__ != "number")
			request.ajaxCount__ = 0;
			
		var tempFunc = "sn" + request.ajaxCount__;
		var wrapper = function()
		{
			success.apply(this, arguments);
			delete sg.request.getJSON[tempFunc];
		};
		sg.request.getJSON[tempFunc] = wrapper;
		if (proxy)
			url = addParam(proxy, "serv", encodeURIComponent(url));
		
		url = addParam(url, "jsonp", encodeURIComponent("sg.request.getJSON['" + tempFunc + "']"));
		var head = document.getElementsByTagName("head");
		
		if (head.length == 0)
			return;
		
		var script = document.createElement("script");
		script.type = "text/javascript";
		
		if (iev == "MSIE")
		{
			script.onreadystatechange = function()
			{
				if (!this.readyState || this.readyState === "loaded" || this.readyState === "complete")
				{
					this.parentNode.removeChild(script);
					script = undefined;
				}
			};
		}
		else
		{
			script.onload = function()
			{
				this.parentNode.removeChild(script);
				script = undefined;
			};
		}
		script.onerror = function()
		{
			if (failed)
				failed.call(this);
			this.parentNode.removeChild(script);
			script = undefined;
		};
		request.ajaxCount__++;
		script.src = url;
		head[0].appendChild(script);
	};
	var createXHR = function()
	{
		if (window.XMLHttpRequest)
			return new XMLHttpRequest;
		else if (window.ActiveXObject)
			return new ActiveXObject("Microsoft.XMLHTTP");
	};
	request.getJSON = getJSON;
	var processStatus = function(xhr, complete, error)
	{
		if (xhr.readyState != 4)
			return;
		if (xhr.status != 200 && xhr.status != 304)
		{
			if (error)
				error.call(this, xhr.status);
			return;
		}
		if (complete)
			complete.call(this, xhr);
	};
	request.ajax = function(url, opts)
	{
		var xhr = createXHR();
		var method = "get";
		var async = true;
		var data = null;
		var user = null;
		var password = null;
		var errCall = null;
		var successCall = null;
		if (opts)
		{
			if (opts.method === "post")
				method = "post";
				
			if (opts.async === false)
				async = false;
				
			if (opts.async === false)
				data = null;
				
			if (opts.user)
				user = opts.user;
				
			if (opts.password)
				password = opts.password;
				
			if (sg.isFunction(opts.error))
				errCall = opts.error;
				
			if (sg.isFunction(opts.complete))
				successCall = opts.complete;
		}
		xhr.open(method, url, async, user, password);
		if (data)
			xhr.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
		if (async === true)
		{
			xhr.onreadystatechange = function(status)
			{
				processStatus(xhr, successCall, errCall);
			};
		}
		if (xhr.readyState == 4)
			return;
		xhr.send(data);
		if (async === false)
			processStatus(xhr, successCall, errCall);
		return request;
	};
	request.get = function(url, opts)
	{
		opts.method = "get";
		request.ajax.call(this, url, opts);
	};
	request.post = function(url, opts)
	{
		opts.method = "post";
		request.ajax.call(this, url, opts);
	};
	return request;
}();