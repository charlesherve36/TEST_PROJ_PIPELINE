var PrintTool = function(parentNode, pMapBase)
{
	var templates = [
		{name:"por_stack_lt", css:"por_stack_lt.css", img:"por_stack_lt.png", type:"portrait"},
		{name:"por_stack_lb", css:"por_stack_lb.css", img:"por_stack_lb.png", type:"portrait"},
		{name:"por_over_lt", css:"por_over_lt.css", img:"por_over_lt.png", type:"portrait"},
		{name:"por_over_lb", css:"por_over_lb.css", img:"por_over_lb.png", type:"portrait"},
		{name:"land_stack_lt", css:"land_stack_lt.css", img:"land_stack_lt.png", type:"landscape"},
		{name:"land_stack_lb", css:"land_stack_lb.css", img:"land_stack_lb.png", type:"landscape"},
		{name:"land_over_lt", css:"land_over_lt.css", img:"land_over_lt.png", type:"landscape"},
		{name:"land_over_lb", css:"land_over_lb.css", img:"land_over_lb.png", type:"landscape"}
	];
	var templates_size = [
		{name:"por_stack_lt", width:17.85, height:21.3},
		{name:"por_stack_lb", width:17.85, height:21.3},
		{name:"por_over_lt", width:17.85, height:25.3},
		{name:"por_over_lb", width:17.85, height:25.3},
		{name:"land_stack_lt", width:20, height:17.55},
		{name:"land_stack_lb", width:25.245, height:14.50},
		{name:"land_over_lt", width:25.245, height:17.55},
		{name:"land_over_lb", width:25.245, height:17.5}
	];
	
	var that = this;
	var pNode = null;
	var Choose = null;
	var checkbox_ID = 0;
	this.activechecked = "unactive";
	
	var mNode = document.createElement("div");
	mNode.id = "Printmenu";
	mNode.className = "toolbar";
	mNode.style.height = (document.body.clientHeight - headerHeight) + "px";
	mNode.style.overflow = "hidden";
	parentNode.appendChild(mNode);
	
	var mNode_title = document.createElement("div");
	mNode_title.className = "toolbartitle";
	var mNode_title_h2 = document.createElement("h2");
	mNode_title_h2.innerHTML = "Print";
	var mNode_title_bkimg = document.createElement("img");
	mNode_title_bkimg.src = "images/right-arrow-of-straight-lines.png";
	AttachEvent(mNode_title_bkimg, "click", function ()
	{
		that.ExitMapEvent();
		mNode.style.width = "0px";
		FindXMLNodeById(document, "Coordinate").style.zIndex = "32767";
	});
	mNode_title.appendChild(mNode_title_h2);
	mNode_title.appendChild(mNode_title_bkimg);
	mNode.appendChild(mNode_title);
	
	var mNode_body = document.createElement("div");
	mNode_body.style.width = "100%";
	mNode_body.style.height = (document.body.clientHeight - headerHeight - 72) + "px";
	mNode_body.style.float = "left";
	mNode_body.style.overflow = "auto";
	mNode.appendChild(mNode_body);
	
	var mNode_hrNode = document.createElement("hr");
	mNode_hrNode.style.float = "left";
	mNode_hrNode.style.padding = "0";
	mNode_hrNode.style.margin = "0";
	mNode_hrNode.style.width = "100%";
	mNode.appendChild(mNode_hrNode);
	
	var mNode_bottom = document.createElement("div");
	mNode_bottom.style.width = "100%";
	mNode_bottom.style.height = "30px";
	mNode_bottom.style.float = "left";
	mNode.appendChild(mNode_bottom);
	
	var printform = document.createElement("form");
	printform.style.height = "100%";
	printform.style.width = "100%";
	mNode_body.appendChild(printform);
	printform.style.border = "0px";
	printform.style.width = "100%";
	printform.style.height = "100%";
	printform.action = "layout.aspx";
	printform.target = "_blank";
	printform.method = "POST";
	sg.addClass(printform, "print-tool-container");
	
	this.createHiddenField = function(parent, name, value)
	{
		var hf = document.createElement("input");
		hf.type = "hidden";
		hf.name = name;
		hf.value = value;
		parent.appendChild(hf);
		return hf;
	};
	
	var pText = document.createElement("input");
	pText.type = "text";
	pText.name = "title";
	pText.style.float = "left";
	pText.style.marginTop = "10px";
	pText.style.marginLeft = "10px";
	pText.style.width = "260px";
	pText.placeholder = "Name";
	var pBtn = document.createElement("img");
	pBtn.src = "images/PC_OtherTool/Print20.png";
	pBtn.style.bottom = "5px";
	pBtn.style.left = "10px";
	pBtn.style.position = "absolute";
	
	var centerField = this.createHiddenField(printform, "center", "");
	var scaleField = this.createHiddenField(printform, "scale", "");
	var layersField = this.createHiddenField(printform, "layers", "");
	var legendsField = this.createHiddenField(printform, "legends", "");
	var templateFields = this.createHiddenField(printform, "template", "");
	var mapDataField = this.createHiddenField(printform, "mapData", "");	
	
	printform.appendChild(pText);
	mNode_bottom.appendChild(pBtn);
	
	AttachEvent(pBtn , "click", function()
	{
		if (!Choose)
		{
			alert("You must choose a template to continue");
			return;
		}
		var cx = pMapBase.getCenterX();
		var cy = pMapBase.getCenterY();
		var scale = pMapBase.ToMapDistX(1);
		var extent = pMapBase.getExtent();
		var center = cx + "," + cy;
		var title = pText.value;
		var legends = "";
		var lgdArr = [];
		for (var o = 0 ; o < that.layerCBs.length ; o++)
		{
			if(that.layerCBs[o].checked)
				lgdArr.push(that.layerCBs[o].value);
		}
		legends = lgdArr.join();
		var mapData = {};
		mapData.scale = scale;
		mapData.center = {x:cx, y:cy};
		mapData.layers = [];
		var layers = pMapBase.getLayers();
		for (var l = layers.length - 1 ; l >= 0 ;l--)
		{
			var layer = layers[l];
			if (layer.toJson && layer.getVisible())
			{
				var json = layer.toJson();
				mapData.layers.push(layers[l].toJson());
			}
		}
		mapData.rotation = pMapBase.getAngle();
		mapDataField.value = JSON.stringify(mapData);
		centerField.value = center;
		scaleField.value = scale;
		layersField.value = [];
		legendsField.value = legends;
		templateFields.value = Choose.name;
		printform.submit();
	}, false);
	
	var rNode = null;
	var rRd1, rRd2 = null;
	var rRd1Text, rRd2Text = null;
	var lb_m_pChk;
	var sp;
	
	rNode = document.createElement("div");
	rNode.style.width = "90%";
	rNode.style.marginLeft = "15px";
	rNode.style.marginTop = "10px";
	rNode.style.float = "left";
	
	rRd1 = document.createElement("Input");
	rRd1.type = "radio";
	rRd1.checked = "checked";
	rRd1.name = "print";
	rRd1.id = "Portrait";
	
	lb_m_pChk = document.createElement("label");
	lb_m_pChk.htmlFor = rRd1.id;
	sp = printform.ownerDocument.createElement("span");
	lb_m_pChk.appendChild(sp);
	
	rRd1Text = document.createElement("Label");
	rRd1Text.innerHTML = "Portrait";
	
	rNode.appendChild(rRd1);
	rNode.appendChild(lb_m_pChk);
	rNode.appendChild(rRd1Text);
	
	rRd2 = document.createElement("Input");
	rRd2.type = "radio";
	rRd2.checked = "";
	rRd2.name = "print";
	rRd2.style.marginLeft = "50px";
	rRd2.id = "Landscape";
	
	lb_m_pChk = document.createElement("label");
	lb_m_pChk.style.marginLeft = "50px";
	lb_m_pChk.htmlFor = rRd2.id;
	sp = printform.ownerDocument.createElement("span");
	lb_m_pChk.appendChild(sp);
	
	rRd2Text = document.createElement("Label");
	rRd2Text.innerHTML = "Landscape";
	
	rNode.appendChild(rRd2);
	rNode.appendChild(lb_m_pChk);
	rNode.appendChild(rRd2Text);
	printform.appendChild(rNode);
	
	AttachEvent(rRd1 , "click", function()
	{
		PorNode.style.display = "";
		LanNode.style.display = "none";
		Choose = null;
		
		for (var i = 0 ; i < print_img1.length ; i++)
			print_img1[i].style.borderColor = "#FFF";
		
	}, false);
	AttachEvent(rRd2 , "click", function()
	{
		PorNode.style.display = "none";
		LanNode.style.display = "";
		Choose = null;
		for (var i = 0 ; i < print_img.length ; i++)
			print_img[i].style.borderColor = "#FFF";
	}, false);
	
	var PorNode = null;
	var LanNode = null;
	
	PorNode = document.createElement("div");
	PorNode.style.float = "left";
	PorNode.id = "Printer";
	PorNode.style.width = "100%";
	sg.addClass(PorNode, "template-view");
	
	var t = 0;
	var print_img = new Array;
	var temp, temp1;
	
	temp1 = document.createElement("div");
	temp1.style.width = "130px";
	temp1.style.height = "150px";
	temp1.style.float = "left";
	temp1.style.paddingTop = "7px";
	temp1.checked = false;
	temp1.style.textAlign = "center";
	temp1.data = templates[t];
	
	temp = document.createElement("img");
	temp.src = "images/layout/" + templates[t++].img;
	temp.style.width = "108px";
	
	var PreviewRange = document.createElement("div");
	PreviewRange.className = "printpreview";
	PreviewRange.style.position = "absolute";
	PreviewRange.style.width = "0px";
	PreviewRange.style.height = "0px";
	PreviewRange.style.zIndex = "0";
	PreviewRange.style.display = "none";
	
	var ENode = document.getElementsByClassName("sgEventLayer");
	ENode[0].appendChild(PreviewRange); //AddToEventLayer to read Event
	
	var midpoint = new sg.geometry.Point;
	midpoint.y = (mapNode.clientHeight / 2);
	midpoint.x = mapNode.clientWidth / 2;
	
	AttachEvent(temp , "click", function() 
	{
		print_img[0].checked = true;
		print_img[0].style.borderColor = "#ccc";
		
		PreviewRange.style.width = templates_size[0].width + "cm";
		PreviewRange.style.height = templates_size[0].height + "cm";
		PreviewRange.style.top = midpoint.y - ((templates_size[0].height / 2) * 38) + "px";
		PreviewRange.style.left = midpoint.x - ((templates_size[0].width / 2) * 38) + "px";
		
		Choose = templates[0];
		for (var i = 0; i < print_img.length ; i++) 
		{
			if (i != 0 && print_img[i].checked == true)
			{
				print_img[i].checked = false;
				print_img[i].style.borderColor = "#fff";
			}
		}
	}, false);
	
	temp1.appendChild(temp);
	print_img.push(temp1);
	
	temp = null, temp1 = null;
	temp1 = document.createElement("div");
	temp1.style.width = "130px";
	temp1.style.height = "150px";
	temp1.style.float = "left";
	temp1.style.paddingTop = "7px";
	temp1.style.textAlign = "center";
	temp1.checked = false;
	temp1.data = templates[t];
	
	temp = document.createElement("img");
	temp.src = "images/layout/" + templates[t++].img;
	temp.style.width = "108px";
	
	AttachEvent(temp , "click", function()
	{
		print_img[1].checked = true;
		print_img[1].style.borderColor = "#ccc";
		
		PreviewRange.style.width = templates_size[1].width + "cm";
		PreviewRange.style.height = templates_size[1].height + "cm";
		PreviewRange.style.top = midpoint.y - ((templates_size[1].height / 2) * 38) + "px";
		PreviewRange.style.left = midpoint.x - ((templates_size[1].width / 2) * 38) + "px";
		
		Choose = templates[1];
		for (var i = 0 ; i < print_img.length ; i++) 
		{
			if (i != 1 && print_img[i].checked == true) 
			{
				print_img[i].checked = false;
				print_img[i].style.borderColor = "#fff";
			}
		}
	}, false);
	
	temp1.appendChild(temp);
	print_img.push(temp1);

	temp = null, temp1 = null;
	temp1 = document.createElement("div");
	temp1.style.width = "130px";
	temp1.style.height = "150px";
	temp1.style.float = "left";
	temp1.style.paddingTop = "7px";
	temp1.style.textAlign = "center";
	temp1.style.marginTop = "10px";
	temp1.checked = false;
	temp1.data = templates[t];
	
	temp = document.createElement("img");
	temp.src = "images/layout/" + templates[t++].img;
	temp.style.width = "108px";
	
	AttachEvent(temp , "click", function()
	{
		print_img[2].checked = true;
		print_img[2].style.borderColor = "#ccc";
		
		PreviewRange.style.width = templates_size[2].width + "cm";
		PreviewRange.style.height = templates_size[2].height + "cm";
		PreviewRange.style.top = midpoint.y - ((templates_size[2].height / 2) * 38) + "px";
		PreviewRange.style.left = midpoint.x - ((templates_size[2].width / 2) * 38) + "px";
		
		Choose = templates[2];
		for (var i = 0 ; i < print_img.length ; i++)
		{
			if (i != 2 && print_img[i].checked == true)
			{
				print_img[i].checked = false;
				print_img[i].style.borderColor = "#fff";
			}
		}
	}, false);
	
	temp1.appendChild(temp);
	print_img.push(temp1);

	temp = null, temp1 = null;
	temp1 = document.createElement("div");
	temp1.style.width = "130px";
	temp1.style.height = "150px";
	temp1.style.float = "left";
	temp1.style.paddingTop = "7px";
	temp1.style.textAlign = "center";
	temp1.style.marginTop = "10px";
	temp1.checked = false;
	temp1.data = templates[t];
	temp = document.createElement("img");
	temp.src = "images/layout/" + templates[t++].img;
	temp.style.width = "108px";
	AttachEvent(temp , "click", function()
	{
		print_img[3].checked = true;
		print_img[3].style.borderColor = "#ccc";
		
		PreviewRange.style.width = templates_size[3].width + "cm";
		PreviewRange.style.height = templates_size[3].height + "cm";
		PreviewRange.style.top = midpoint.y - ((templates_size[3].height / 2) * 38) + "px";
		PreviewRange.style.left = midpoint.x - ((templates_size[3].width / 2) * 38) + "px";
		
		Choose = templates[3];
		for (var i = 0 ; i < print_img.length ; i++)
		{
			if (i != 3 && print_img[i].checked == true)
			{
				print_img[i].checked = false;
				print_img[i].style.borderColor = "#fff";
			}
		}
	}, false);
	temp1.appendChild(temp);
	print_img.push(temp1);
	
	
	for (var i = 0 ; i < print_img.length ; i++)
	{
		print_img[i].style.border = "2px #fff solid";
		print_img[i].style.borderRadius = "10px";
		PorNode.appendChild(print_img[i]);
	}

	LanNode = document.createElement("div");
	LanNode.id = "Printer";
	LanNode.style.height = "300px";
	LanNode.style.width = "100%";
	LanNode.style.float = "left";
	LanNode.style.display = "none";

	var print_img1 = new Array;

	temp = null, temp1 = null;
	temp1 = document.createElement("div");
	temp1.style.width = "130px";
	temp1.style.height = "100px";
	temp1.style.float = "left";
	temp1.style.paddingTop = "7px";
	temp1.style.textAlign = "center";
	temp1.checked = false;
	temp1.data = templates[t];
	temp = document.createElement("img");
	temp.src = "images/layout/" + templates[t++].img;
	temp.style.width = "120px";
	temp.checked = false;
	AttachEvent(temp , "click",function()
	{
		print_img1[0].checked = true;
		print_img1[0].style.borderColor = "#ccc";
		
		PreviewRange.style.width = templates_size[4].width + "cm";
		PreviewRange.style.height = templates_size[4].height + "cm";
		PreviewRange.style.top = midpoint.y - ((templates_size[4].height / 2) * 38) + "px";
		PreviewRange.style.left = midpoint.x - ((templates_size[4].width / 2) * 38) + "px";

		Choose = templates[4];
		for (var i = 0; i < print_img1.length ; i++)
		{
			if (i != 0 && print_img1[i].checked == true)
			{
				print_img1[i].checked = false;
				print_img1[i].style.borderColor = "#fff";
			}
		}
	}, false);
	temp1.appendChild(temp);
	print_img1.push(temp1);


	temp = null, temp1 = null;
	temp1 = document.createElement("div");
	temp1.style.width = "130px";
	temp1.style.height = "100px";
	temp1.style.float = "left";
	temp1.style.paddingTop = "7px";
	temp1.style.textAlign = "center";
	temp1.checked = false;
	temp1.data = templates[t];
	temp = document.createElement("img");
	temp.src = "images/layout/" + templates[t++].img;
	temp.style.width = "120px";
	temp.checked = false;
	AttachEvent(temp , "click", function() 
	{
		print_img1[1].checked = true;
		print_img1[1].style.borderColor = "#ccc";
		
		PreviewRange.style.width = templates_size[5].width + "cm";
		PreviewRange.style.height = templates_size[5].height + "cm";
		PreviewRange.style.top = midpoint.y - ((templates_size[5].height / 2) * 38) + "px";
		PreviewRange.style.left = midpoint.x - ((templates_size[5].width / 2) * 38) + "px";

		Choose = templates[5];
		for (var i = 0; i < print_img1.length ; i++) 
		{
			if (i != 1 && print_img1[i].checked == true) 
			{
				print_img1[i].checked = false;
				print_img1[i].style.borderColor = "#fff";
			}
		}
		
	}, false);
	temp1.appendChild(temp);
	print_img1.push(temp1);


	temp = null, temp1 = null;
	temp1 = document.createElement("div");
	temp1.style.width = "130px";
	temp1.style.height = "100px";
	temp1.style.float = "left";
	temp1.style.paddingTop = "7px";
	temp1.style.textAlign = "center";
	temp1.style.marginTop = "10px";	
	temp1.checked = false;
	temp1.data = templates[t];
	temp = document.createElement("img");
	temp.src = "images/layout/" + templates[t++].img;
	temp.style.width = "120px";
	temp.checked = false;
	AttachEvent(temp , "click", function() 
	{
		print_img1[2].checked = true;
		print_img1[2].style.borderColor = "#ccc";
		
		PreviewRange.style.width = templates_size[6].width + "cm";
		PreviewRange.style.height = templates_size[6].height + "cm";
		PreviewRange.style.top = midpoint.y - ((templates_size[6].height / 2) * 38) + "px";
		PreviewRange.style.left = midpoint.x - ((templates_size[6].width / 2) * 38) + "px";
		
		Choose = templates[6];
		for (var i = 0; i < print_img1.length ; i++) 
		{
			if (i != 2 && print_img1[i].checked == true) 
			{
				print_img1[i].checked = false;
				print_img1[i].style.borderColor = "#fff";
			}
		}
	}, false);
	temp1.appendChild(temp);
	print_img1.push(temp1);
	
	temp = null, temp1 = null;
	temp1 = document.createElement("div");
	temp1.style.width = "130px";
	temp1.style.height = "100px";
	temp1.style.float = "left";
	temp1.style.paddingTop = "7px";
	temp1.style.textAlign = "center";
	temp1.style.marginTop = "10px";
	temp1.checked = false;
	temp1.data = templates[t];
	temp = document.createElement("img");
	temp.src = "images/layout/" + templates[t++].img;
	temp.style.width = "120px";
	temp.checked = false;
	AttachEvent(temp , "click", function() 
	{
		print_img1[3].checked = true;
		print_img1[3].style.borderColor = "#ccc";
		
		PreviewRange.style.width = templates_size[7].width + "cm";
		PreviewRange.style.height = templates_size[7].height + "cm";
		PreviewRange.style.top = midpoint.y - ((templates_size[7].height / 2) * 38) + "px";
		PreviewRange.style.left = midpoint.x - ((templates_size[7].width / 2) * 38) + "px";
		
		Choose = templates[7];
		for (var i = 0 ; i < print_img1.length ; i++) 
		{
			if (i != 3 && print_img1[i].checked == true) 
			{
				print_img1[i].checked = false;
				print_img1[i].style.borderColor = "#fff";
			}
		}
	}, false);
	temp1.appendChild(temp);

	print_img1.push(temp1);
	
	
	for (var i = 0; i < print_img1.length ; i++) 
	{
		print_img1[i].style.border = "2px #fff solid";
		print_img1[i].style.borderRadius = "10px";
		LanNode.appendChild(print_img1[i]);
	}
	printform.appendChild(PorNode);
	printform.appendChild(LanNode);
	
	for (var i = 0 ; i < print_img.length ; i++)
	{
		print_img[i].style.border = "2px #fff solid";
		print_img[i].style.borderRadius = "10px";
		PorNode.appendChild(print_img[i]);
	}
	
	temp = null;
	temp = document.createElement("div");
	temp.style.float = "left";
	temp.style.marginTop = "10px";
	temp.style.marginLeft = "20px";
	printform.appendChild(temp);
	
	this.createCheck = function(parent, text, check) 
	{
		var cb = document.createElement("input");
		var textSpan = document.createElement("span");
		textSpan.innerHTML = text;
		cb.type = "checkbox";
		cb.id = "PTCheckbox" + checkbox_ID;
		checkbox_ID++;
		
		var lb_m_pChk = printform.ownerDocument.createElement("LABEL");
		lb_m_pChk.htmlFor = cb.id;
		
		var sp = printform.ownerDocument.createElement("span");
		lb_m_pChk.appendChild(sp);
		
		if(check == true)
		{
			lb_m_pChk.style.marginLeft = "2em";
			lb_m_pChk.style.marginBottom = "5px";
		}

		parent.appendChild(cb);
		parent.appendChild(lb_m_pChk);
		parent.appendChild(textSpan);
		parent.appendChild(document.createElement("br"));
		return cb;
	};
	
	var useLegendCB = this.createCheck(temp, "Show Legend");
	useLegendCB.name = "UseLegends";
	var layers = pMapBase.getLayers();
	var tLyr = null;
	
	AttachEvent(useLegendCB , "click", function() 
	{
		if (useLegendCB.checked == true) 
		{
			for (var i = 0 ; i < that.layerCBs.length; i++) 
				that.layerCBs[i].disabled = false;
		}
		else if (useLegendCB.checked == false) 
		{
			for (var i = 0 ; i < that.layerCBs.length; i++) 
				that.layerCBs[i].disabled = true;
		}
	}, false);
	
	for (var i = 0 ; i < layers.length ; i++) 
	{
		var lyr = layers[i];
		if (layers[i].sgsService)
		{
			tLyr = lyr;
			break;
		}
	}
	this.layerCBs = [];
	var visible;
	if (tLyr) 
	{
		var inLyrs = tLyr.getLayers();
		
		if (inLyrs && inLyrs.length > 0) 
		{
			for (var j = 0 ; j < inLyrs.length ; j++) 
			{
				var inLyr = inLyrs[j];
				var lyrName = inLyr.getName();
				var visible = inLyr.getVisible();
				var inCB = this.createCheck(temp, lyrName, true);
				inCB.style.marginLeft = "2em";
				inCB.style.marginBottom = "5px";
				inCB.disabled = true; 
				this.layerCBs.push(inCB);
				inCB.value = lyrName;
			}
		}
	}
	
	this.ActiveMapEvent = function()
	{
		this.activechecked = "active";
		PreviewRange.style.display = "block";
	};
	this.ExitMapEvent = function()
	{
		this.activechecked = "unactive";
		PreviewRange.style.display = "none";
	};
};