var mobile = CheckDevice();
if(!mobile)
{
	var ProcessTool = function(parentNode, pMapBase)
	{
		var ctrlOpts = { showValue: true };
		var fillColor = "#ffff00", lineColor = "#000000", showValue = true, rasterOpacity = .5, lineWidth = 3;
		if (ctrlOpts)
		{
			var fillColor = ctrlOpts.fillColor ? ctrlOpts.fillColor : fillColor;
			var lineColor = ctrlOpts.lineColor ? ctrlOpts.lineColor : lineColor;
			var lineWidth = ctrlOpts.lineWidth ? ctrlOpts.lineWidth : lineWidth;
			var rasterOpacity = ctrlOpts.rasterOpacity ? ctrlOpts.rasterOpacity : rasterOpacity;
			var rasterTransColor = ctrlOpts.rasterTransColor ? ctrlOpts.rasterTransColor : null;
			var showValue = ctrlOpts.showValue == true ? true : false;
		}
		var that = this;
		that.activechecked = "unactive";
		var toolkits;
		var processes;
		var processSelect;
		var title;
		var cons = [];
		var hpack = pMapBase.getHPackage();
		var m_Panel;
		
		pMapBase.geoms = [];
		pMapBase.prLayers = [];
		pMapBase.inputGeoms = [];
		
		var mNode = document.createElement("div");
		mNode.id = "Geo-processmenu";
		mNode.className = "toolbar";
		mNode.style.height = (document.body.clientHeight - headerHeight) + "px";
		parentNode.appendChild(mNode);
		
		var mNode_hrNode = document.createElement("hr");
		mNode_hrNode.style.position = "absolute";
		mNode_hrNode.style.bottom = "30px";
		mNode_hrNode.style.width = "100%";
		mNode.appendChild(mNode_hrNode);
		
		var mNode_title = document.createElement("div");
		mNode_title.className = "toolbartitle";
		var mNode_title_h2 = document.createElement("h2");
		mNode_title_h2.innerHTML = "Geo Process";
		var mNode_title_bkimg = document.createElement("img");
		mNode_title_bkimg.src = "images/right-arrow-of-straight-lines.png";
		AttachEvent(mNode_title_bkimg, "click", function ()
		{
			that.clearResult();
			that.ExitMapEvent();
			mNode.style.width = "0px";
			FindXMLNodeById(document, "Coordinate").style.zIndex = "32767";
		});
		mNode_title.appendChild(mNode_title_h2);
		mNode_title.appendChild(mNode_title_bkimg);
		
		mNode.appendChild(mNode_title);
		
		var pProcessToolGroup = document.createElement("div");
		pProcessToolGroup.style.width = "100%";
		pProcessToolGroup.style.height = "30px";
		pProcessToolGroup.style.position = "absolute";
		pProcessToolGroup.style.bottom = "5px";
		pProcessToolGroup.style.left = "10px";
		mNode.appendChild(pProcessToolGroup);
		
		var pNode = document.createElement("div");
		pNode.style.width = "100%";
		pNode.style.overflow = "auto";
		pNode.style.height = (document.body.clientHeight - headerHeight - 90) + "px";
		mNode.appendChild(pNode);
		
		var pProcess_title = document.createElement("label");
		pProcess_title.style.position = "absolute";
		pProcess_title.style.marginTop = "10px";
		pProcess_title.style.left = "10px";
		pProcess_title.fontSize = "12px";
		pProcess_title.innerHTML = "Select the Process:";
		pNode.appendChild(pProcess_title);
		var pProcess_Select = document.createElement("select");
		pProcess_Select.style.position = "absolute";
		pProcess_Select.style.marginTop = "30px";
		pProcess_Select.style.left = "10px";
		pProcess_Select.style.width = "260px";
		pProcess_Select.onchange = function()
		{
			SwitchProcess(pProcess_Select.options.item(pProcess_Select.selectedIndex).process);
		};
		pNode.appendChild(pProcess_Select);
		
		var pProcess_ToolResult = document.createElement("div");
		pProcess_ToolResult.style.marginTop = "60px";
		pProcess_ToolResult.style.marginLeft = "10px";
		pProcess_ToolResult.style.position = "absolute";
		pProcess_ToolResult.style.width = "100%";
		pProcess_ToolResult.height = (document.body.clientHeight - headerHeight - 90) + "px";
		pProcess_ToolResult.style.overflow = "hidden";
		pNode.appendChild(pProcess_ToolResult);
		
		
		var pProcess_ResultPage = document.createElement("div");//append result page
		pProcess_ResultPage.id = "ProcessResultmenu";
		pProcess_ResultPage.className = "toolbar";
		pProcess_ResultPage.style.height = (document.body.clientHeight - headerHeight) + "px";
		parentNode.appendChild(pProcess_ResultPage);
		
		var ResultPage_hrNode = document.createElement("hr");
		ResultPage_hrNode.style.position = "absolute";
		ResultPage_hrNode.style.bottom = "30px";
		ResultPage_hrNode.style.width = "100%";
		pProcess_ResultPage.appendChild(ResultPage_hrNode);
		
		var ResultPage_title = document.createElement("div");
		ResultPage_title.className = "toolbartitle";
		var ResultPage_title_h2 = document.createElement("h2");
		ResultPage_title_h2.innerHTML = "Result";
		var ResultPage_title_bkimg = document.createElement("img");
		ResultPage_title_bkimg.src = "images/right-arrow-of-straight-lines.png";
		ResultPage_title_bkimg.title = "Close Result Page";
		
		AttachEvent(ResultPage_title_bkimg, "click", function ()
		{
			ResultPage_Result.innerHTML = "";
			that.clearResult();
			pProcess_ResultPage.style.width = "0px";
		});	
		
		ResultPage_title.appendChild(ResultPage_title_h2);
		ResultPage_title.appendChild(ResultPage_title_bkimg);
		pProcess_ResultPage.appendChild(ResultPage_title);
		
		var ResultPage_Result = document.createElement("div");
		ResultPage_Result.id = "QueryReultpage_Result";
		ResultPage_Result.style.position = "absolute";
		ResultPage_Result.style.marginTop = "40px";
		ResultPage_Result.style.left = "0px";
		ResultPage_Result.style.width = "100%";
		ResultPage_Result.style.height = (document.body.clientHeight - headerHeight - 115) + "px";
		ResultPage_Result.style.overflow = "auto";
		pProcess_ResultPage.appendChild(ResultPage_Result);
		
		var result_count = pNode.ownerDocument.createElement("div");
		result_count.style.width = "100%";
		result_count.style.float = "left";
		result_count.style.position = "absolute";
		result_count.style.left = "10px";
		result_count.style.bottom = "45px";
		pProcess_ResultPage.appendChild(result_count);
		
		GetResource();
		SwitchProcess(processes[0]);
		
		this.ActiveMapEvent = function()
		{
			that.activechecked = "active";
			if (ft)
				ft.ExitMapEvent(pMapBase);
		};
		this.ExitMapEvent = function()
		{
			that.activechecked = "unactive";
			if (ft)
				ft.InitMapEvent(pMapBase);
		};
		
		function SwitchProcess(process)
		{
			if (processes.length <= 0)
			{
				pProcessToolGroup.innerHTML = "No Process Tool";
				return;
			}
			for (var c = 0 ; c < cons.length; c++)
				cons[c].destructor();
			
			cons = [];
			pProcessToolGroup.innerHTML = "";
			pProcess_ToolResult.innerHTML = "";
			cons = [];
			
			var paras = FindXMLNodes(process, "Parameter");
			var groupname = GetXMLFirstChildNodeValue(process, "GroupName");
			var output = GetXMLFirstChildNodeValue(process, "Output");
			var name = GetXMLFirstChildNodeValue(process, "Name");
			for (var p = 0; p < paras.length ; p++)
			{
				var controlName = GetXMLFirstChildNodeValue(paras[p], "Control");
				switch (controlName)
				{
					case "Edit":
						var ctrlDiv = buildEdit(paras[p]);
						break;
					case "Check":
						var ctrlDiv = buildCheck(paras[p]);
						break;
					case "ComboBox":
						var ctrlDiv = buildComboBox(paras[p]);
						break;
					case "CheckList":
						var ctrlDiv = buildCheckList(paras[p]);
						break;
					case "EnvComboBox":
						var ctrlDiv = buildEnvComboBox(paras[p]);
						break;
					case "FolderEdit":
						var ctrlDiv = buildFolderEdit(paras[p]);
						break;
					case "SQLEdit":
						var ctrlDiv = buildSQLEdit(paras[p]);
						break;
					case "PointsList":
						var ctrlDiv = buildPointsList(paras[p]);
						break;
					case "LineStringList":
						var ctrlDiv = buildLineStringList(paras[p]);
						break;
					case "PolygonList":
						var ctrlDiv = buildPolygonList(paras[p]);
						break;
					default:
						var ctrlDiv = buildEdit(paras[p]);
						break;
				}
				ctrlDiv.style.margin = "5px";
				var hrNode = document.createElement("hr");
				hrNode.style.width = "100%";
				pProcess_ToolResult.appendChild(hrNode);
				pProcess_ToolResult.appendChild(ctrlDiv);
			}
			
			var exec = document.createElement("img");
			var clear = document.createElement("img");
			var clearInput = document.createElement("img");
			
			exec.src = "images/PC_OtherTool/Execute20.png";
			exec.style.marginTop = "5px";
			exec.title = "Execute Process";
			AttachEvent(exec, "click", function()
			{
				var paraStr = "Agent.aspx/ExecuteAddon?Class=" + groupname + "&Method=" + name + "&parameters=[";
				for (var c = 0 ; c < cons.length ; c++)
				{
					if(cons[c].toParaStr())
						paraStr = paraStr + '"' + encodeURIComponent(cons[c].toParaStr()) + '",';
					else
					{
						alert("Invalid Parameter");
						return;
					}
				}
				if (paraStr.charAt(paraStr.length - 1) != "[")
					paraStr = paraStr.slice(0, paraStr.length - 1);
				
				paraStr = paraStr + "]";
				var ajax = new AjaxAgent(paraStr, false, false);
				ajax.SendRequest(paraStr, function(xmlhttp)
				{
					if (window.DOMParser)
					{
						var parser = new DOMParser;
						var doc = parser.parseFromString(xmlhttp.responseText, "text/xml");
					}
					else
					{
						var doc = new ActiveXObject("Microsoft.XMLDOM");
						doc.async = false;
						doc.loadXML(xmlhttp.responseText);
					}
					
					if (!doc)
						return;
					
					var exception = FindXMLNodes(doc, "exception");
					if (output == "Stream")
					{
						displayRoute(doc);
						return;
					}
					else if (output == "RasterClass")
					{
						var result = FindXMLFirstNode(doc, "Result");
						if(!result)
							return;
						var fp = FindXMLNodes(result, "FilePath");
						if (fp.length == 0)
							return;
						var filePath = GetXMLFirstChildNodeValue(result, "FilePath");
						var rasterLayer = new MapLayer("SuperGIS Server", "Agent.aspx");
						rasterLayer.setOpacity(rasterOpacity);
						rasterLayer.setOverlay(filePath, rasterTransColor);
						if (pMapBase.prLayers.length > 0)
						{
							pMapBase.RemoveLayer(pMapBase.prLayers[0]);
							pMapBase.prLayers[0] = rasterLayer;
						}
						else
							pMapBase.prLayers.push(rasterLayer);
						
						pMapBase.AddLayer(rasterLayer);
						pMapBase.RefreshMap(true);
						return;
					}
					else if (output == "Integer" || output == "Double" || output == "Long" || output == "Boolean" || output == "String")
					{
						var result = FindXMLFirstNode(doc, "Result");
						if (result && result.childNodes.length > 0)
							displayValue(result.childNodes[0].nodeValue);
					}
					else if (output == "FeatureClass")
						displayFeature(doc);
					else if (exception)
						alert("No Result");
					else
						window.open(paraStr);
				}, null);
			}, false);
			
			var result_tool_img_group = document.createElement("div");
			result_tool_img_group.style.width = "100%";
			result_tool_img_group.style.position = "absolute";
			result_tool_img_group.style.bottom = "5px";
			clear.src = "images/result.png";
			clear.style.marginLeft = "10px";
			clear.title = "Clear Process Result";
			AttachEvent(clear, "click", function()
			{
				for (var g = 0 ; g < pMapBase.geoms.length ; g++)
				{
					pMapBase.geoms[g].Destroy();
				}
				pMapBase.geoms = [];
				for (var r = 0 ; r < pMapBase.prLayers.length ; r++)
				{
					pMapBase.RemoveLayer(pMapBase.prLayers[r]);
				}
				pMapBase.prLayers = [];
				pMapBase.RefreshMap(true);
			}, false);
			result_tool_img_group.appendChild(clear);
			pProcess_ResultPage.appendChild(result_tool_img_group);
			
			clearInput.src = "images/input.png";
			clearInput.style.marginTop = "5px";
			clearInput.style.marginLeft = "10px";
			clearInput.title = "Clear Input Geometries";
			AttachEvent(clearInput, "click", function()
			{
				for (var g = 0 ; g < pMapBase.inputGeoms.length ; g++)
				{
					pMapBase.inputGeoms[g].Destroy();
				}
				pMapBase.inputGeoms = [];
			}, false);
			
			pProcessToolGroup.appendChild(exec);
			result_tool_img_group.appendChild(clear);
			pProcessToolGroup.appendChild(clearInput);
		}
		
		function GetResource()
		{
			var ajax = new AjaxAgent("Agent.aspx", false, false);
			ajax.SendRequest("", function(xmlhttp)
			{
				var r = xmlhttp.responseXML;
				toolkits = FindXMLFirstNode(r, "Toolkits");
				processes = FindXMLNodes(r, "Toolkit");
				if(processes.length <= 0)
				{
					var opt = new Option("No Process Tool");
					pProcess_Select.options.add(opt);
					return;
				}
				for(var p = 0 ; p < processes.length ; p++)
				{
					var groupname = GetXMLFirstChildNodeValue(processes[p], "GroupName");
					var name = GetXMLFirstChildNodeValue(processes[p], "Name");
					var opt = new Option(groupname + "/" + name);
					opt.process = processes[p];
					pProcess_Select.options.add(opt);
				}
			}, null);
		}
		
		function displayFeature(pDoc)
		{
			var pNodes = FindXMLNodes(pDoc.documentElement, "Feature");
			var geomGroup = [];
			var featureList = null;
			if (showValue)
			{
				pProcess_ResultPage.style.width = "300px";
				ResultPage_Result.innerHTML = "";
			}
			var pValues = new Array;
			var cnt = 0;
			for (var i = 0 ; i < pNodes.length ; i++)
			{
				var pGeoms = FindXMLNodes(pNodes.item(i), "Geometry");
				if (pGeoms == null || pGeoms.length <= 0)
					continue;
				
				var geom = ImportGeometryXML(pMapBase, pGeoms.item(0));
				
				if (geom.putFillColor)
					geom.putFillColor(fillColor);
				if (geom.putLineColor)
					geom.putLineColor(lineColor);
				if (geom.putLineWidth)
					geom.putLineWidth(lineWidth);
				
				pMapBase.geoms.push(geom);
				geomGroup.push(geom);
				if (showValue)
				{
					var pValue = GetXMLChildNode(pNodes.item(i), "Values").childNodes;
					var GID = pNodes.item(i).getAttribute("ID");
					var result = document.createElement("div");
					if (i % 2 == 1)
						result.style.backgroundColor = "#DCDCDC";
					result.style.width = "100%";
					result.style.height = "40px";
					result.style.float = "left";
					var result_text = document.createElement("label");
					result_text.style.fontSize = "18px";
					result_text.style.marginTop = "10px";
					result_text.style.marginLeft = "20px";
					result_text.style.float = "left";
					result_text.innerHTML = GID ? GID : "Feature : " + i;
					var result_content = document.createElement("img");
					result_content.src = "images/PC_OtherTool/Go-Search.png";
					result_content.style.marginTop = "10px";
					result_content.style.marginRight = "20px";
					result_content.style.float = "right";
					result_content.value_index = i;
					AttachEvent(result_content, "click", function()
					{
						var idx = this.value_index;
						showValues(pValues[idx], idx, geomGroup);
					});
					result.appendChild(result_text);
					result.appendChild(result_content);
					ResultPage_Result.appendChild(result);
					pValues.push(pValue);
					cnt++;
				}
			}
			result_count.innerHTML = "Execute " + cnt + " records.";
			pMapBase.RefreshMap(true);
		}
		
		function showValues (pValues, idx, geomGroup)
		{
			if (!pValues)
				return;
			var mapparent = FindXMLNodeById(document, "mapNode");
			var content = document.createElement("div");
			
			for (var i = 0 ; i < pValues.length ; i++)
			{
				if (pValues[i].nodeType == 1)
					content.innerHTML += ( "<strong>" + pValues[i].nodeName + "</strong> : " + pValues[i].firstChild.nodeValue + "<br>");
			}
			
			for (var p = 0; p < geomGroup.length ; p++)
			{
				if (geomGroup[p].putLineColor)
					geomGroup[p].putLineColor(lineColor);
				
				if (geomGroup[p].putFillColor)
					geomGroup[p].putFillColor(fillColor);
					
				if (geomGroup[p].putLineWidth)
					geomGroup[p].putLineWidth(lineWidth);
			}
			if (geomGroup[idx].putLineColor)
				geomGroup[idx].putLineColor("#00ff00");
			
			if (geomGroup[idx].putFillColor)
				geomGroup[idx].putFillColor("#aaffaa");
				
			if (geomGroup[idx].putLineWidth)
				geomGroup[idx].putLineWidth(5);
			
			var midpoint = new sg.geometry.Point;
			var geomextent = geomGroup[idx].getExtent();
			geomGroup[idx].getExtent();
			
			midpoint.x = (geomextent.xmax + geomextent.xmin) / 2;
			midpoint.y = (geomextent.ymax + geomextent.ymin) / 2;
			
			var closeEvent = function()
			{
				for (var p = 0; p < geomGroup.length ; p++)
				{
					if (geomGroup[p].putLineColor)
						geomGroup[p].putLineColor(lineColor);
					
					if (geomGroup[p].putFillColor)
						geomGroup[p].putFillColor(fillColor);
						
					if (geomGroup[p].putLineWidth)
						geomGroup[p].putLineWidth(lineWidth);
				}
				pMapBase.RefreshMap(true);
			}
			
			pMapBase.infoWindow.setTitle("Process attributes");
			pMapBase.infoWindow.setContent(content);
			pMapBase.infoWindow.setCloseEvent(closeEvent);
			pMapBase.infoWindow.resize(300, 240);
			pMapBase.infoWindow.show(midpoint);
			pMapBase.MoveMapTo(midpoint.x, midpoint.y);
			pMapBase.RefreshMap(true);
		}
		
		this.clearResult = function()
		{
			if(pMapBase.geoms)
			{
				for (var g = 0 ; g < pMapBase.geoms.length ; g++)
				{
					pMapBase.geoms[g].Destroy();
				}
				pMapBase.geoms = [];
				for (var r = 0 ; r < pMapBase.prLayers.length ; r++)
				{
					pMapBase.RemoveLayer(pMapBase.prLayers[r]);
				}
				pMapBase.prLayers = [];
				pMapBase.RefreshMap(true);
			}
		};
		
		function buildCheck(para)
		{
			var nameNode = para.getElementsByTagName("Name");
			if (nameNode)
				var controlName = para.getElementsByTagName("Name")[0].firstChild.nodeValue;

			var typeNode = para.getElementsByTagName("Type");
			
			if (typeNode)
				var type = para.getElementsByTagName("Type")[0].firstChild.nodeValue;

			var ctrlDiv = document.createElement("div");
			var checkInput = document.createElement("input");
			checkInput.setAttribute("type", "checkbox");
			
			var name = para.getElementsByTagName("Name")[0].firstChild.nodeValue;
			var optionalNode = para.getElementsByTagName("Optional");
			
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
				
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(checkInput);
			cons.push(ctrlDiv);
			
			ctrlDiv.toParaStr = function()
			{
				return checkInput.checked ? "1" : "0";
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildComboBox(para)
		{
			var ctrlDiv = document.createElement("div");
			var select = document.createElement("select");
			var name = para.getElementsByTagName("Name")[0].firstChild.nodeValue;
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			var dataNode = para.getElementsByTagName("Data");
			if (dataNode && dataNode.length > 0)
				var data = dataNode[0].firstChild.nodeValue;

			var opt = data.split("|");
			for (var o = 0 ; o < opt.length ; o++)
			{
				var optsElem = new Option(opt[o]);
				select.options.add(optsElem);
			}
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(select);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function()
			{
				if (optional != "True" && select.options.item(select.selectedIndex).text == "")
					return null;
				return select.options.item(select.selectedIndex).text;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildEnvComboBox(para)
		{
			var ctrlDiv = document.createElement("div");
			var name = para.getElementsByTagName("Name")[0].firstChild.nodeValue;
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";

			var nameText = document.createTextNode(name);
			var addEnvBtn = document.createElement("button");
			addEnvBtn.innerHTML = "Assign on the map";
			function onMD(e)
			{
				AttachEvent(hpack, "mousemove", onMM);
				AttachEvent(hpack, "mouseup", onMU);
				var pos = pMapBase.getCursorPosition(e);
				var pt = pMapBase.ToMapPoint(pos.X, pos.Y);
				leftInput.value = pt.X;
				topInput.value = pt.Y;
			}
			function onMM(e)
			{
				var pos = pMapBase.getCursorPosition(e);
				var pt = pMapBase.ToMapPoint(pos.X, pos.Y);
				rightInput.value = pt.X;
				bottomInput.value = pt.Y;
			}
			function onMU(e)
			{
				DetachEvent(hpack, "mousemove", onMM);
				DetachEvent(hpack, "mouseup", onMU);
				DetachEvent(hpack, "mousedown", onMD);
				addEnvBtn.innerHTML = "Assign on the map";
			}
			function addEnv(e)
			{
				AttachEvent(hpack, "mousedown", onMD);
			}
			addEnvBtn.onclick = function(e)
			{
				AttachEvent(hpack, "click", addEnv);
				addEnvBtn.innerHTML = "Push And Drag";
			};
			var brNode = document.createElement("br");
			var brNode2 = document.createElement("br");
			var leftInput = document.createElement("input");
			var leftText = document.createTextNode("Left:");
			var topInput = document.createElement("input");
			var topText = document.createTextNode("Top:");
			var rightInput = document.createElement("input");
			var rightText = document.createTextNode("Right:");
			var bottomInput = document.createElement("input");
			var bottomText = document.createTextNode("Bottom:");
			leftInput.style.width = "90px";
			topInput.style.width = "90px";
			rightInput.style.width = "90px";
			bottomInput.style.width = "90px";
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(brNode2);
			ctrlDiv.appendChild(leftText);
			ctrlDiv.appendChild(leftInput);
			ctrlDiv.appendChild(topText);
			ctrlDiv.appendChild(topInput);
			ctrlDiv.appendChild(brNode);
			ctrlDiv.appendChild(rightText);
			ctrlDiv.appendChild(bottomInput);
			ctrlDiv.appendChild(bottomText);
			ctrlDiv.appendChild(rightInput);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(addEnvBtn);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function()
			{
				var paraStr = leftInput.value + " " + topInput.value + " " + rightInput.value + " " + bottomInput.value;
				if (optional != "True" && paraStr == "")
					return null;
				
				return paraStr;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function Validate(para, input)
		{
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
			
			if (optional != "True" && input == "")
				return null;
			
			var typeNode = para.getElementsByTagName("type");
			if (typeNode)
				var type = typeNode[0].firstChild.nodeValue
			
			if (type.indexOf("Double") != -1)
			{
				if (isNaN(parseFloat(input)))
					return null;
				else
					return true;
			}
			else if (type.indexOf("Long") != -1)
			{
				if (isNaN(parseFloat(input)))
					return null;
				else
					return true;
			}
			else if (type.indexOf("Boolean") != -1)
			{
				if (parseFloat(str) == 1 || parseFloat(input) == 0)
					return true;
				else
					return null;
			}
			else
				return true;
		}
		
		function buildEdit(para)
		{
			var ctrlDiv = document.createElement("div");
			var nameNode = para.getElementsByTagName("Name");
			var typeNode = para.getElementsByTagName("type");
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue;
				
			if (typeNode)
				var type = typeNode[0].firstChild.nodeValue;

			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
				
			if (type == "FeatureClass")
				name = name + "[FeatureName]";

			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			input.style.width = "150px";
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(input);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function()
			{
				if (!Validate(para, input.value))
					return null;
				return input.value;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildSQLEdit(para)
		{
			var ctrlDiv = document.createElement("div");
			var nameNode = para.getElementsByTagName("Name");
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue + " ";
			
			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
			
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			input.style.width = "150px";
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(input);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function()
			{
				if (!Validate(para, input.value))
					return null;

				return input.value;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildCheckList(para)
		{
			var ctrlDiv = document.createElement("div");
			var select = document.createElement("select");
			select.setAttribute("multiple", "1");
			select.style.width = "95%";
			var name = para.getElementsByTagName("Name")[0].firstChild.nodeValue;
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;

			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			var dataNode = para.getElementsByTagName("Data");
			
			if (dataNode && dataNode.length > 0)
				var data = dataNode[0].firstChild.nodeValue

			var opt = data.split("|");
			for (var o = 0 ; o < opt.length ; o++)
			{
				var optsElem = new Option(opt[o]);
				select.options.add(optsElem);
			}
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(select);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function() 
			{
				var str = "";
				for (var i = 0 ; i < select.options.length ; i++)
				{
					if (select.options.item(i).selected)
						str = str + select.options.item(i).text + "|";
				}
				str = str.slice(0, str.length - 1);
				if (optional != "True" && str == "")
					return null;

				return str;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildFolderEdit(para)
		{
			var ctrlDiv = document.createElement("div");
			var nameNode = para.getElementsByTagName("Name");
			
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue + " ";
			
			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue
			
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			input.style.width = "150px";
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(input);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function()
			{
				if (!Validate(para, input.value))
					return null;
				return input.value;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildPointsList(para)
		{
			var status = 0;
			var mps = [];
			var pts = [];
			var ctrlDiv = document.createElement("div");
			var pointList = document.createElement("select");
			
			var addPointBtn = document.createElement("button");
			addPointBtn.style.backgroundColor = "#FFF";
			addPointBtn.style.border = "1px solid #555555";
			addPointBtn.style.marginTop = "10px";
			
			var removePointBtn = document.createElement("button");
			removePointBtn.style.marginLeft = "10px";
			removePointBtn.style.backgroundColor = "#FFF";
			removePointBtn.style.border = "1px solid #555555";
			removePointBtn.style.marginTop = "10px";
			
			var startAddByClick = document.createElement("button");
			startAddByClick.style.backgroundColor = "#FFF";
			startAddByClick.style.border = "1px solid #555555";
			startAddByClick.style.marginTop = "10px";
			
			pointList.setAttribute("multiple", " ");
			pointList.style.width = "225px";
			pointList.style.marginTop = "10px";
			var AddInputPoint = function(pt)
			{
				pts.push(pt);
				var op = new Option("( " + pt.X.toFixed(4) + " , " + pt.Y.toFixed(4) + " )");
				pointList.options.add(op);
				var mp = new Point(pMapBase);
				mp.putFillColor(fillColor);
				mp.putLineColor(lineColor);
				mp.SetPoint(pt);
				mps.push(mp);
				pMapBase.inputGeoms.push(mp);
			};
			var addPoint = function(e) 
			{
				var pos = pMapBase.getCursorPosition(e);
				var pt = pMapBase.ToMapPoint(pos.X, pos.Y);
				AddInputPoint(pt);
			};
			startAddByClick.innerHTML = "Add Points By clicking";
			startAddByClick.onclick = function() 
			{
				if (!status)
				{
					AttachEvent(hpack, "click", addPoint);
					status = 1;
					startAddByClick.innerHTML = "Done";
				} 
				else
				{
					DetachEvent(hpack, "click", addPoint);
					status = 0;
					startAddByClick.innerHTML = "Add Points By clicking";
				}
			};
			removePointBtn.onclick = function(e)
			{
				pointList.innerHTML = "";
				for (var p = 0 ; p < mps.length ; p++)
					mps[p].Destroy();
				mps = [];
				pts = [];
			};
			removePointBtn.innerHTML = "Clear Points";
			addPointBtn.onclick = function(e)
			{
				if (!xField.value || !yField.value)
				{
					alert("X and Y should not be empty");
					return;
				}
				if (isNaN(parseFloat(xField.value)) || isNaN(parseFloat(yField.value)))
				{
					alert("X and Y should be a number");
					return;
				}
				AddInputPoint(new MapPoint(parseFloat(xField.value), parseFloat(yField.value)));
			};
			addPointBtn.innerHTML = "Add Point";
			var xField = document.createElement("input");
			var yField = document.createElement("input");
			var xText = document.createTextNode("X : ");
			var yText = document.createTextNode("Y : ");
			xField.setAttribute("type", "text");
			yField.setAttribute("type", "text");
			xField.style.width = "90px";
			yField.style.width = "90px";
			
			var nameNode = para.getElementsByTagName("Name");
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue;
			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
			
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
				
			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(xText);
			ctrlDiv.appendChild(xField);
			ctrlDiv.appendChild(yText);
			ctrlDiv.appendChild(yField);
			ctrlDiv.appendChild(addPointBtn);
			ctrlDiv.appendChild(removePointBtn);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(pointList);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(startAddByClick);
			cons.push(ctrlDiv);
			
			ctrlDiv.toParaStr = function()
			{
				var str = pts.length < 2 ? "POINT" : "MULTIPOINT(";
				if (optional != "True" && pts.length < 1)
					return null;
				for (var i = 0 ; i < pts.length ; i++)
				{
					var ptStr = pts[i].X + " " + pts[i].Y;
					ptStr = "(" + ptStr + ")";
					str = str + ptStr;
					if (i != pts.length - 1)
						str = str + ",";
				}
				if (pts.length > 1)
					str = str + ")";
				return str;
			};
			ctrlDiv.destructor = function()
			{
				DetachEvent(hpack, "click", addPoint);
			};
			return ctrlDiv;
		}
		
		function buildLineStringList(para)
		{
			var status = 0;
			var lineGeom = null;
			var pts = [];
			var ctrlDiv = document.createElement("div");
			var pointList = document.createElement("select");
			var addPointBtn = document.createElement("button");
			addPointBtn.style.backgroundColor = "#FFF";
			addPointBtn.style.border = "1px solid #555555";
			addPointBtn.style.marginTop = "10px";
			
			var removePointBtn = document.createElement("button");
			removePointBtn.style.marginLeft = "10px";
			removePointBtn.style.backgroundColor = "#FFF";
			removePointBtn.style.border = "1px solid #555555";
			removePointBtn.style.marginTop = "10px";
			
			var startAddByClick = document.createElement("button");
			startAddByClick.style.backgroundColor = "#FFF";
			startAddByClick.style.border = "1px solid #555555";
			startAddByClick.style.marginTop = "10px";
			
			pointList.setAttribute("multiple", " ");
			pointList.style.width = "225px";
			pointList.style.marginTop = "10px";
			var AddInputPoint = function(pt)
			{
				pts.push(pt);
				var op = new Option("( " + pt.X.toFixed(4) + " , " + pt.Y.toFixed(4) + " )");
				pointList.options.add(op);
				if (lineGeom)
				{
					lineGeom.AddPoint(pt);
					lineGeom.RebuildElement();
				}
				else
				{
					lineGeom = new Polyline(pMapBase);
					lineGeom.putLineColor(lineColor);
					lineGeom.AddPoint(pt);
					pMapBase.inputGeoms.push(lineGeom);
				}
			};
			var addPoint = function(e)
			{
				var pos = pMapBase.getCursorPosition(e);
				var pt = pMapBase.ToMapPoint(pos.X, pos.Y);
				AddInputPoint(pt);
			};
			startAddByClick.innerHTML = "Add Points By clicking";
			startAddByClick.onclick = function()
			{
				if (!status)
				{
					AttachEvent(hpack, "click", addPoint);
					status = 1;
					startAddByClick.innerHTML = "Done";
				}
				else
				{
					DetachEvent(hpack, "click", addPoint);
					status = 0;
					startAddByClick.innerHTML = "Add Points By clicking";
				}
			};
			removePointBtn.onclick = function(e)
			{
				pointList.innerHTML = "";
				if (lineGeom) 
					lineGeom.Destroy();
				lineGeom = null;
				pts = [];
			};
			removePointBtn.innerHTML = "Clear Points";
			addPointBtn.onclick = function(e)
			{
				if (!xField.value || !yField.value)
				{
					alert("X and Y should not be empty");
					return;
				}
				if (isNaN(parseFloat(xField.value)) || isNaN(parseFloat(yField.value)))
				{
					alert("X and Y should be a number");
					return;
				}
				var op = new Option(xField.value + " " + yField.value);
				AddInputPoint(new MapPoint(parseFloat(xField.value), parseFloat(yField.values)));
			};
			addPointBtn.innerHTML = "Add Point";
			var xField = document.createElement("input");
			var yField = document.createElement("input");
			var xText = document.createTextNode("X : ");
			var yText = document.createTextNode("Y : ");
			xField.setAttribute("type", "text");
			yField.setAttribute("type", "text");
			xField.style.width = "90px";
			yField.style.width = "90px";
			var nameNode = para.getElementsByTagName("Name");
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue;
			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;

			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";

			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(xText);
			ctrlDiv.appendChild(xField);
			ctrlDiv.appendChild(yText);
			ctrlDiv.appendChild(yField);
			ctrlDiv.appendChild(addPointBtn);
			ctrlDiv.appendChild(removePointBtn);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(pointList);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(startAddByClick);
			cons.push(ctrlDiv);
			
			ctrlDiv.toParaStr = function()
			{
				if (optional != "True" && pts.length < 1)
					return null;
				var str = "LINESTRING(";
				for (var i = 0 ; i < pts.length ; i++)
				{
					var ptStr = pts[i].X + " " + pts[i].Y;
					str = str + ptStr;
					if (i != pts.length - 1)
						str = str + ",";
				}
				str = str + ")";
				return str;
			};
			ctrlDiv.destructor = function()
			{
				DetachEvent(hpack, "click", addPoint);
			};
			return ctrlDiv;
		}
		function buildPolygonList(para)
		{
			var status = 0;
			var poly = null;
			var pts = [];
			var ctrlDiv = document.createElement("div");
			var pointList = document.createElement("select");
			var addPointBtn = document.createElement("button");
			addPointBtn.style.backgroundColor = "#FFF";
			addPointBtn.style.border = "1px solid #555555";
			addPointBtn.style.marginTop = "10px";
			
			var removePointBtn = document.createElement("button");
			removePointBtn.style.marginLeft = "10px";
			removePointBtn.style.backgroundColor = "#FFF";
			removePointBtn.style.border = "1px solid #555555";
			removePointBtn.style.marginTop = "10px";
			
			var startAddByClick = document.createElement("button");
			startAddByClick.style.backgroundColor = "#FFF";
			startAddByClick.style.border = "1px solid #555555";
			startAddByClick.style.marginTop = "10px";
			
			pointList.setAttribute("multiple", " ");
			pointList.style.width = "225px";
			pointList.style.marginTop = "10px";
			
			var AddInputPoint = function(pt)
			{
				pts.push(pt);
				var op = new Option("( " + pt.X.toFixed(4) + " , " + pt.Y.toFixed(4) + " )");
				pointList.options.add(op);
				if (poly)
				{
					poly.AddPoint(0, pt);
					poly.RebuildElement();
				}
				else
				{
					poly = new Polygon(pMapBase);
					poly.putLineColor(lineColor);
					poly.putFillColor(fillColor);
					poly.AddPoint(0, pt);
					pMapBase.inputGeoms.push(poly);
				}
			};
			var addPoint = function(e)
			{
				var pos = pMapBase.getCursorPosition(e);
				var pt = pMapBase.ToMapPoint(pos.X, pos.Y);
				var op = new Option(pt.X + " " + pt.Y);
				AddInputPoint(pt);
			};
			startAddByClick.innerHTML = "Add Points By clicking";
			startAddByClick.onclick = function()
			{
				if(!status)
				{
					AttachEvent(hpack, "click", addPoint);
					status = 1;
					startAddByClick.innerHTML = "Done";
				}
				else
				{
					DetachEvent(hpack, "click", addPoint);
					status = 0;
					startAddByClick.innerHTML = "Add Points By clicking";
				}
			};
			removePointBtn.onclick = function(e)
			{
				pointList.innerHTML = "";
				if (poly)
				{
					poly.Destroy();
					poly = null;
				}
				pts = [];
			};
			removePointBtn.innerHTML = "Clear Points";
			addPointBtn.onclick = function(e)
			{
				if (!xField.value || !yField.value)
				{
					alert("X and Y should not be empty");
					return;
				}
				if (isNaN(parseFloat(xField.value)) || isNaN(parseFloat(yField.value)))
				{
					alert("X and Y should be a number");
					return;
				}
				AddInputPoint(new MapPoint(parseFloat(xField.value), parseFloat(yField.value)));
			};
			
			addPointBtn.innerHTML = "Add Point";
			var xField = document.createElement("input");
			var yField = document.createElement("input");
			var xText = document.createTextNode("X : ");
			var yText = document.createTextNode("Y : ");
			xField.setAttribute("type", "text");
			yField.setAttribute("type", "text");
			xField.style.width = "90px";
			yField.style.width = "90px";
			
			var nameNode = para.getElementsByTagName("Name");
			
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue;
			
			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
			
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(xText);
			ctrlDiv.appendChild(xField);
			ctrlDiv.appendChild(yText);
			ctrlDiv.appendChild(yField);
			ctrlDiv.appendChild(addPointBtn);
			ctrlDiv.appendChild(removePointBtn);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(pointList);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(startAddByClick);
			cons.push(ctrlDiv);
			
			ctrlDiv.toParaStr = function()
			{
				if (optional != "True" && pts.length < 1)
					return null;
				
				var str = "POLYGON((";
				for (var i = 0 ; i < pts.length ; i++)
				{
					var ptStr = pts[i].X + " " + pts[i].Y;
					str = str + ptStr;
					str = str + ",";
				}
				str = str + pts[0].X + " " + pts[0].Y + "))";
				return str;
			};
			ctrlDiv.destructor = function()
			{
				DetachEvent(hpack, "click", addPoint);
			};
			return ctrlDiv;
		}
		
	}
}
else
{
	function ProcessTool(parentNode, pMapBase)
	{
		var ctrlOpts = { showValue: true };
		var fillColor = "#ffff00", lineColor = "#000000", showValue = true, rasterOpacity = .5, lineWidth = 3;
		if (ctrlOpts)
		{
			var fillColor = ctrlOpts.fillColor ? ctrlOpts.fillColor : fillColor;
			var lineColor = ctrlOpts.lineColor ? ctrlOpts.lineColor : lineColor;
			var lineWidth = ctrlOpts.lineWidth ? ctrlOpts.lineWidth : lineWidth;
			var rasterOpacity = ctrlOpts.rasterOpacity ? ctrlOpts.rasterOpacity : rasterOpacity;
			var rasterTransColor = ctrlOpts.rasterTransColor ? ctrlOpts.rasterTransColor : null;
			var showValue = ctrlOpts.showValue == true ? true : false;
		}
		var that = this;
		var toolkits;
		var processes;
		var processSelect;
		var title;
		var cons = [];
		var hpack = pMapBase.getHPackage();
		var m_Panel;
		
		pMapBase.geoms = [];
		pMapBase.prLayers = [];
		pMapBase.inputGeoms = [];
		
		var mNode = document.createElement("div");
		mNode.id = "Geo-processmenu";
		mNode.className = "toolbar";
		mNode.style.height = (document.body.clientHeight) + "px";
		parentNode.appendChild(mNode);
		
		var mNode_hrNode = document.createElement("hr");
		mNode_hrNode.style.position = "absolute";
		mNode_hrNode.style.bottom = "5%";
		mNode_hrNode.style.width = "100%";
		mNode.appendChild(mNode_hrNode);
		
		var mNode_title = document.createElement("div");
		mNode_title.className = "toolbartitle";
		var mNode_title_h2 = document.createElement("h2");
		mNode_title_h2.innerHTML = "Geo Process";
		var mNode_title_bkimg = document.createElement("img");
		mNode_title_bkimg.src = "images/right-arrow-of-straight-lines.png";
		AttachEvent(mNode_title_bkimg, "click", function ()
		{
			that.clearResult();
			mNode.style.width = "0px";
			FindXMLNodeById(document, "Coordinate").style.zIndex = "32767";
		});
		mNode_title.appendChild(mNode_title_h2);
		mNode_title.appendChild(mNode_title_bkimg);
		
		mNode.appendChild(mNode_title);
		
		
		var pProcessToolGroup = document.createElement("div");
		pProcessToolGroup.style.width = "100%";
		pProcessToolGroup.style.height = "4%";
		pProcessToolGroup.style.position = "absolute";
		pProcessToolGroup.style.bottom = "5px";
		pProcessToolGroup.style.left = "10px";
		mNode.appendChild(pProcessToolGroup);
		
		var pNode = document.createElement("div");
		pNode.style.width = "100%";
		pNode.style.overflow = "auto";
		pNode.style.height = (document.body.clientHeight - (document.body.clientHeight * 0.1)) + "px";
		mNode.appendChild(pNode);
		
		var pProcess_title = document.createElement("label");
		pProcess_title.style.position = "absolute";
		pProcess_title.style.marginTop = "2%";
		pProcess_title.style.left = "10px";
		pProcess_title.style.fontSize = "35pt";
		pProcess_title.innerHTML = "Select the Process:";
		pNode.appendChild(pProcess_title);
		var pProcess_Select = document.createElement("select");
		pProcess_Select.style.position = "absolute";
		pProcess_Select.style.marginTop = "9%";
		pProcess_Select.style.left = "10px";
		pProcess_Select.style.width = "90%";
		pProcess_Select.onchange = function()
		{
			SwitchProcess(pProcess_Select.options.item(pProcess_Select.selectedIndex).process);
		};
		pNode.appendChild(pProcess_Select);
		
		var pProcess_ToolResult = document.createElement("div");
		pProcess_ToolResult.style.marginTop = "20%";
		pProcess_ToolResult.style.marginLeft = "10px";
		pProcess_ToolResult.style.position = "absolute";
		pProcess_ToolResult.style.width = "100%";
		pProcess_ToolResult.style.height = (document.body.clientHeight - (document.body.clientHeight * 0.1) - (document.body.clientHeight * 0.16)) + "px";
		pProcess_ToolResult.style.overflow = "hidden";
		pNode.appendChild(pProcess_ToolResult);
		
		var pProcess_ResultPage = document.createElement("div");//append result page
		pProcess_ResultPage.id = "ProcessResultmenu";
		pProcess_ResultPage.className = "toolbar";
		pProcess_ResultPage.style.height = (document.body.clientHeight) + "px";
		parentNode.appendChild(pProcess_ResultPage);
		
		var ResultPage_hrNode = document.createElement("hr");
		ResultPage_hrNode.style.position = "absolute";
		ResultPage_hrNode.style.bottom = "5%";
		ResultPage_hrNode.style.width = "100%";
		pProcess_ResultPage.appendChild(ResultPage_hrNode);
		
		var ResultPage_title = document.createElement("div");
		ResultPage_title.className = "toolbartitle";
		var ResultPage_title_h2 = document.createElement("h2");
		ResultPage_title_h2.innerHTML = "Result";
		var ResultPage_title_bkimg = document.createElement("img");
		ResultPage_title_bkimg.src = "images/right-arrow-of-straight-lines.png";
		ResultPage_title_bkimg.title = "Close Result Page";
		
		AttachEvent(ResultPage_title_bkimg, "click", function ()
		{
			ResultPage_Result.innerHTML = "";
			that.clearResult();
			pProcess_ResultPage.style.width = "0px";
			mNode.style.width = "80%";
		});	
		
		ResultPage_title.appendChild(ResultPage_title_h2);
		ResultPage_title.appendChild(ResultPage_title_bkimg);
		pProcess_ResultPage.appendChild(ResultPage_title);
		
		var ResultPage_Result = document.createElement("div");
		ResultPage_Result.id = "QueryReultpage_Result";
		ResultPage_Result.style.position = "absolute";
		ResultPage_Result.style.marginTop = document.body.clientHeight * 0.1 + "px";
		ResultPage_Result.style.left = "0px";
		ResultPage_Result.style.width = "100%";
		ResultPage_Result.style.height = (document.body.clientHeight - (document.body.clientHeight * 0.1) - (document.body.clientHeight * 0.11)) + "px";
		ResultPage_Result.style.overflow = "auto";
		pProcess_ResultPage.appendChild(ResultPage_Result);
		
		var result_count = pNode.ownerDocument.createElement("div");
		result_count.style.width = "100%";
		result_count.style.float = "left";
		result_count.style.position = "absolute";
		result_count.style.fontSize = "45pt";
		result_count.style.left = "10px";
		result_count.style.bottom = "6%";
		pProcess_ResultPage.appendChild(result_count);
		
		GetResource();
		SwitchProcess(processes[0]);
		
		function SwitchProcess(process)
		{
			if (processes.length <= 0)
			{
				pProcessToolGroup.innerHTML = "No Process Tool";
				return;
			}
			for (var c = 0 ; c < cons.length ; c++)
				cons[c].destructor();
			
			pProcessToolGroup.innerHTML = "";
			pProcess_ToolResult.innerHTML = "";
			cons = [];
			
			var paras = FindXMLNodes(process, "Parameter");
			var groupname = GetXMLFirstChildNodeValue(process, "GroupName");
			var output = GetXMLFirstChildNodeValue(process, "Output");
			var name = GetXMLFirstChildNodeValue(process, "Name");
			for (var p = 0; p < paras.length ; p++)
			{
				var controlName = GetXMLFirstChildNodeValue(paras[p], "Control");
				switch (controlName)
				{
					case "Edit":
						var ctrlDiv = buildEdit(paras[p]);
						break;
					case "Check":
						var ctrlDiv = buildCheck(paras[p]);
						break;
					case "ComboBox":
						var ctrlDiv = buildComboBox(paras[p]);
						break;
					case "CheckList":
						var ctrlDiv = buildCheckList(paras[p]);
						break;
					case "EnvComboBox":
						var ctrlDiv = buildEnvComboBox(paras[p]);
						break;
					case "FolderEdit":
						var ctrlDiv = buildFolderEdit(paras[p]);
						break;
					case "SQLEdit":
						var ctrlDiv = buildSQLEdit(paras[p]);
						break;
					case "PointsList":
						var ctrlDiv = buildPointsList(paras[p]);
						break;
					case "LineStringList":
						var ctrlDiv = buildLineStringList(paras[p]);
						break;
					case "PolygonList":
						var ctrlDiv = buildPolygonList(paras[p]);
						break;
					default:
						var ctrlDiv = buildEdit(paras[p]);
						break;
				}
				ctrlDiv.style.margin = "5px";
				var hrNode = document.createElement("hr");
				hrNode.style.width = "100%";
				pProcess_ToolResult.appendChild(hrNode);
				pProcess_ToolResult.appendChild(ctrlDiv);
			}
			
			var exec = document.createElement("img");
			var clear = document.createElement("img");
			var clearInput = document.createElement("img");
			
			exec.src = "images/Mobile_OtherTool/Execute30.png";
			exec.style.width = "10%";
			exec.style.height = "100%";
			
			AttachEvent(exec, "click", function()
			{
				var paraStr = "Agent.aspx/ExecuteAddon?Class=" + groupname + "&Method=" + name + "&parameters=[";
				for (var c = 0 ; c < cons.length ; c++)
				{
					if(cons[c].toParaStr())
						paraStr = paraStr + '"' + encodeURIComponent(cons[c].toParaStr()) + '",';
					else
					{
						alert("Invalid Parameter");
						return;
					}
				}
				if (paraStr.charAt(paraStr.length - 1) != "[")
					paraStr = paraStr.slice(0, paraStr.length - 1);
				
				paraStr = paraStr + "]";
				var ajax = new AjaxAgent(paraStr, false, false);
				ajax.SendRequest(paraStr, function(xmlhttp)
				{
					if (window.DOMParser)
					{
						var parser = new DOMParser;
						var doc = parser.parseFromString(xmlhttp.responseText, "text/xml");
					}
					else
					{
						var doc = new ActiveXObject("Microsoft.XMLDOM");
						doc.async = false;
						doc.loadXML(xmlhttp.responseText);
					}
					
					if (!doc)
						return;
					
					var exception = FindXMLNodes(doc, "exception");
					if (output == "Stream")
					{
						displayRoute(doc);
						return;
					}
					else if (output == "RasterClass")
					{
						var result = FindXMLFirstNode(doc, "Result");
						if(!result)
							return;
						var fp = FindXMLNodes(result, "FilePath");
						if (fp.length == 0)
							return;
						var filePath = GetXMLFirstChildNodeValue(result, "FilePath");
						var rasterLayer = new MapLayer("SuperGIS Server", "Agent.aspx");
						rasterLayer.setOpacity(rasterOpacity);
						rasterLayer.setOverlay(filePath, rasterTransColor);
						if (pMapBase.prLayers.length > 0)
						{
							pMapBase.RemoveLayer(pMapBase.prLayers[0]);
							pMapBase.prLayers[0] = rasterLayer;
						}
						else
							pMapBase.prLayers.push(rasterLayer);
						
						pMapBase.AddLayer(rasterLayer);
						pMapBase.RefreshMap(true);
						return;
					}
					else if (output == "Integer" || output == "Double" || output == "Long" || output == "Boolean" || output == "String")
					{
						var result = FindXMLFirstNode(doc, "Result");
						if (result && result.childNodes.length > 0)
							displayValue(result.childNodes[0].nodeValue);
					}
					else if (output == "FeatureClass")
						displayFeature(doc);
					else if (exception)
						alert("No Result");
					else
						window.open(paraStr);
				}, null);
			}, false);
			
			var result_tool_img_group = document.createElement("div");
			result_tool_img_group.style.width = "100%";
			result_tool_img_group.style.height = "4%";
			result_tool_img_group.style.position = "absolute";
			result_tool_img_group.style.bottom = "5px";
			clear.src = "images/result.png";
			clear.style.marginLeft = "2%";
			clear.style.width = "10%";
			clear.style.height = "100%";
			clear.title = "Clear Process Result";
			AttachEvent(clear, "click", function()
			{
				for (var g = 0 ; g < pMapBase.geoms.length ; g++)
					pMapBase.geoms[g].Destroy();
				
				pMapBase.geoms = [];
				for (var r = 0 ; r < pMapBase.prLayers.length ; r++)
					pMapBase.RemoveLayer(pMapBase.prLayers[r]);
				
				pMapBase.prLayers = [];
				pMapBase.RefreshMap(true);
			}, false);
			result_tool_img_group.appendChild(clear);
			pProcess_ResultPage.appendChild(result_tool_img_group);
			
			clearInput.src = "images/Mobile_OtherTool/input30.png";
			clearInput.style.marginLeft = "10px";
			clearInput.style.width = "10%";
			clearInput.style.height = "100%";
			AttachEvent(clearInput, "click", function()
			{
				for (var g = 0 ; g < pMapBase.inputGeoms.length ; g++)
					pMapBase.inputGeoms[g].Destroy();
				
				pMapBase.inputGeoms = [];
			}, false);
			
			pProcessToolGroup.appendChild(exec);
			result_tool_img_group.appendChild(clear);
			pProcessToolGroup.appendChild(clearInput);
		}
		
		function GetResource()
		{
			var ajax = new AjaxAgent("Agent.aspx", false, false);
			ajax.SendRequest("", function(xmlhttp)
			{
				var r = xmlhttp.responseXML;
				toolkits = FindXMLFirstNode(r, "Toolkits");
				processes = FindXMLNodes(r, "Toolkit");
				if (processes.length <= 0)
				{
					var opt = new Option("No Process Tool");
					pProcess_Select.options.add(opt);
					return;
				}
				for (var p = 0 ; p < processes.length ; p++)
				{
					var groupname = GetXMLFirstChildNodeValue(processes[p], "GroupName");
					var name = GetXMLFirstChildNodeValue(processes[p], "Name");
					var opt = new Option(groupname + "/" + name);
					opt.process = processes[p];
					pProcess_Select.options.add(opt);
				}
			}, null);
		}
		
		function displayFeature(pDoc)
		{
			var pNodes = FindXMLNodes(pDoc.documentElement, "Feature");
			var geomGroup = [];
			var featureList = null;
			if (showValue)
			{
				pProcess_ResultPage.style.width = "80%";
				pProcess_ResultPage.style.zIndex = "32767";
				ResultPage_Result.innerHTML = "";
			}
			var pValues = new Array;
			var cnt = 0;
			for (var i = 0 ; i < pNodes.length ; i++)
			{
				var pGeoms = FindXMLNodes(pNodes.item(i), "Geometry");
				if (pGeoms == null || pGeoms.length <= 0)
					continue;
				
				var geom = ImportGeometryXML(pMapBase, pGeoms.item(0));
				
				if (geom.putFillColor)
					geom.putFillColor(fillColor);
				if (geom.putLineColor)
					geom.putLineColor(lineColor);
				if (geom.putLineWidth)
					geom.putLineWidth(lineWidth);
				
				pMapBase.geoms.push(geom);
				geomGroup.push(geom);
				if (showValue)
				{
					var pValue = GetXMLChildNode(pNodes.item(i), "Values").childNodes;
					var GID = pNodes.item(i).getAttribute("ID");
					var result = document.createElement("div");
					if (i % 2 == 1)
						result.style.backgroundColor = "#DCDCDC";
					result.style.width = "100%";
					result.style.height = "8%";
					result.style.float = "left";
					var result_text = document.createElement("label");
					result_text.style.fontSize = "45pt";
					result_text.style.marginTop = "2%";
					result_text.style.marginLeft = "20px";
					result_text.style.float = "left";
					result_text.innerHTML = GID ? GID : "Feature : " + i;
					var result_content = document.createElement("img");
					result_content.src = "images/PC_OtherTool/Go-Search.png";
					result_content.style.marginTop = "10px";
					result_content.style.marginRight = "10px";
					result_content.style.width = "8%";
					result_content.style.height = "70%";
					result_content.style.float = "right";
					result_content.value_index = i;
					AttachEvent(result_content, "click", function()
					{
						var idx = this.value_index;
						showValues(pValues[idx], idx, geomGroup);
						mNode.style.width = "0px";
						
					});
					result.appendChild(result_text);
					result.appendChild(result_content);
					ResultPage_Result.appendChild(result);
					pValues.push(pValue);
					cnt++;
				}
			}
			result_count.innerHTML = "Execute " + cnt + " records.";
			pMapBase.RefreshMap(true);
		}
		
		function showValues (pValues, idx, geomGroup)
		{
			if (!pValues)
				return;
			var mapparent = FindXMLNodeById(document, "mapNode");
			var content = document.createElement("div");
			content.style.fontSize = "35pt";
			content.style.marginLeft = "2%";
			
			for (var i = 0 ; i < pValues.length ; i++)
			{
				if (pValues[i].nodeType == 1)
					content.innerHTML += ( "<strong>" + pValues[i].nodeName + "</strong> : " + pValues[i].firstChild.nodeValue + "<br>");
			}
			
			for (var p = 0 ; p < geomGroup.length ; p++)
			{
				if (geomGroup[p].putLineColor)
					geomGroup[p].putLineColor(lineColor);
				
				if (geomGroup[p].putFillColor)
					geomGroup[p].putFillColor(fillColor);
					
				if (geomGroup[p].putLineWidth)
					geomGroup[p].putLineWidth(lineWidth);
			}
			if (geomGroup[idx].putLineColor)
				geomGroup[idx].putLineColor("#00ff00");
			
			if (geomGroup[idx].putFillColor)
				geomGroup[idx].putFillColor("#aaffaa");
				
			if (geomGroup[idx].putLineWidth)
				geomGroup[idx].putLineWidth(5);
			
			var midpoint = new sg.geometry.Point;
			var geomextent = geomGroup[idx].getExtent();
			geomGroup[idx].getExtent();
			
			midpoint.x = (geomextent.xmax + geomextent.xmin) / 2;
			midpoint.y = (geomextent.ymax + geomextent.ymin) / 2;
			
			var closeEvent = function()
			{
				for (var p = 0 ; p < geomGroup.length ; p++)
				{
					if (geomGroup[p].putLineColor)
						geomGroup[p].putLineColor(lineColor);
					
					if (geomGroup[p].putFillColor)
						geomGroup[p].putFillColor(fillColor);
						
					if (geomGroup[p].putLineWidth)
						geomGroup[p].putLineWidth(lineWidth);
				}
				pMapBase.RefreshMap(true);
			};
			
			var mobile_result_title = document.createElement("div");
			mobile_result_title.style.float = "left";
			mobile_result_title.style.width = "100%";
			mobile_result_title.style.height = "17%";
			mobile_result_title.style.overflow = "hide";
			mobile_result_title.style.backgroundColor = "#2E8457";
			
			var mobile_result_title_label = document.createElement("label");
			mobile_result_title_label.style.float = "left";
			mobile_result_title_label.style.color = "#FFF";
			mobile_result_title_label.style.fontSize = "35pt";
			mobile_result_title_label.style.marginLeft = "2%";
			mobile_result_title_label.style.marginTop = "2%";
			mobile_result_title.appendChild(mobile_result_title_label);

			var mobile_result_body = document.createElement("div");
			mobile_result_body.style.float = "left";
			mobile_result_body.style.width = "100%";
			mobile_result_body.style.height = "66%";
			mobile_result_body.style.overflow = "auto";
			
			var mobile_result_bottom = document.createElement("div");
			mobile_result_bottom.style.float = "left";
			mobile_result_bottom.style.borderTop = "solid";
			mobile_result_bottom.style.width = "100%";
			mobile_result_bottom.style.height = "16%";
			
			var resultNode = FindXMLNodeById(document, "mobilebox");
			resultNode.innerHTML = "";
			resultNode.appendChild(mobile_result_title);
			resultNode.appendChild(mobile_result_body);
			resultNode.appendChild(mobile_result_bottom);
			
			var Back_btn = document.createElement("input");
			Back_btn.type = "button";
			Back_btn.value = "Back to list";
			Back_btn.style.marginLeft = "15px";
			Back_btn.style.marginTop = "1%";
			Back_btn.style.backgroundColor = "#FFF";
			Back_btn.style.border = "1px solid #555555";
			mobile_result_bottom.appendChild(Back_btn);
			
			AttachEvent(Back_btn, "click", function ()
			{
				closeEvent();
				pMapBase.infoWindow.hide();
				resultNode.style.height = "0px";
				resultNode.innerHTML = "";
				pProcess_ResultPage.style.width = "80%";
			});
			
			mobile_result_title_label.innerHTML = "Process attributes";
			mobile_result_body.appendChild(content);
			
			pMapBase.infoWindow.setTitle("Process attributes");
			pMapBase.infoWindow.setContent("...................");
			pMapBase.infoWindow.setCloseEvent(closeEvent);
			pMapBase.infoWindow.resize(80, 50);
			pMapBase.infoWindow.show(midpoint);
			
			mNode.style.width = "0px";
			pProcess_ResultPage.style.width = "0px";
			resultNode.style.height = "35%";
			resultNode.style.zIndex = "32767";
			
			pMapBase.MoveMapTo(midpoint.x, midpoint.y);
			pMapBase.RefreshMap(true);
		}
		
		this.clearResult = function()
		{
			if(pMapBase.geoms)
			{
				for (var g = 0 ; g < pMapBase.geoms.length ; g++)
					pMapBase.geoms[g].Destroy();
				
				pMapBase.geoms = [];
				for (var r = 0 ; r < pMapBase.prLayers.length ; r++)
					pMapBase.RemoveLayer(pMapBase.prLayers[r]);
				
				pMapBase.prLayers = [];
				pMapBase.RefreshMap(true);
			}
		};
		
		function buildCheck(para)
		{
			var nameNode = para.getElementsByTagName("Name");
			if (nameNode)
				var controlName = para.getElementsByTagName("Name")[0].firstChild.nodeValue;

			var typeNode = para.getElementsByTagName("Type");
			
			if (typeNode)
				var type = para.getElementsByTagName("Type")[0].firstChild.nodeValue;

			var ctrlDiv = document.createElement("div");
			var checkInput = document.createElement("input");
			checkInput.setAttribute("type", "checkbox");
			
			var name = para.getElementsByTagName("Name")[0].firstChild.nodeValue;
			var optionalNode = para.getElementsByTagName("Optional");
			
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
				
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(checkInput);
			cons.push(ctrlDiv);
			
			ctrlDiv.toParaStr = function()
			{
				return checkInput.checked ? "1" : "0";
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildComboBox(para)
		{
			var ctrlDiv = document.createElement("div");
			var select = document.createElement("select");
			var name = para.getElementsByTagName("Name")[0].firstChild.nodeValue;
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			var dataNode = para.getElementsByTagName("Data");
			if (dataNode && dataNode.length > 0)
				var data = dataNode[0].firstChild.nodeValue;

			var opt = data.split("|");
			for (var o = 0 ; o < opt.length ; o++)
			{
				var optsElem = new Option(opt[o]);
				select.options.add(optsElem);
			}
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(select);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function()
			{
				if (optional != "True" && select.options.item(select.selectedIndex).text == "")
					return null;
				return select.options.item(select.selectedIndex).text;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildEnvComboBox(para)
		{
			var ctrlDiv = document.createElement("div");
			var name = para.getElementsByTagName("Name")[0].firstChild.nodeValue;
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";

			var nameText = document.createTextNode(name);
			var addEnvBtn = document.createElement("button");
			addEnvBtn.innerHTML = "Assign on the map";
			function onMD(e)
			{
				AttachEvent(hpack, "touchmove", onMM);
				AttachEvent(hpack, "touchend", onMU);
				var pos = pMapBase.getCursorPosition(e);
				var pt = pMapBase.ToMapPoint(pos.X, pos.Y);
				leftInput.value = pt.X;
				topInput.value = pt.Y;
			}
			function onMM(e)
			{
				var pos = pMapBase.getCursorPosition(e);
				var pt = pMapBase.ToMapPoint(pos.X, pos.Y);
				rightInput.value = pt.X;
				bottomInput.value = pt.Y;
			}
			function onMU(e)
			{
				DetachEvent(hpack, "touchmove", onMM);
				DetachEvent(hpack, "touchend", onMU);
				DetachEvent(hpack, "touchstart", onMD);
				addEnvBtn.innerHTML = "Assign on the map";
			}
			function addEnv(e)
			{
				AttachEvent(hpack, "touchstart", onMD);
			}
			addEnvBtn.onclick = function(e)
			{
				AttachEvent(hpack, "click", addEnv);
				addEnvBtn.innerHTML = "Push And Drag";
			};
			var brNode = document.createElement("br");
			var brNode2 = document.createElement("br");
			var leftInput = document.createElement("input");
			var leftText = document.createTextNode("Left:");
			var topInput = document.createElement("input");
			var topText = document.createTextNode("Top:");
			var rightInput = document.createElement("input");
			var rightText = document.createTextNode("Right:");
			var bottomInput = document.createElement("input");
			var bottomText = document.createTextNode("Bottom:");
			leftInput.style.width = "30%";
			topInput.style.width = "30%";
			rightInput.style.width = "30%";
			bottomInput.style.width = "30%";
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(brNode2);
			ctrlDiv.appendChild(leftText);
			ctrlDiv.appendChild(leftInput);
			ctrlDiv.appendChild(topText);
			ctrlDiv.appendChild(topInput);
			ctrlDiv.appendChild(brNode);
			ctrlDiv.appendChild(rightText);
			ctrlDiv.appendChild(bottomInput);
			ctrlDiv.appendChild(bottomText);
			ctrlDiv.appendChild(rightInput);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(addEnvBtn);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function()
			{
				var paraStr = leftInput.value + " " + topInput.value + " " + rightInput.value + " " + bottomInput.value;
				if (optional != "True" && paraStr == "")
					return null;
				
				return paraStr;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function Validate(para, input)
		{
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
			
			if (optional != "True" && input == "")
				return null;
			
			var typeNode = para.getElementsByTagName("type");
			if (typeNode)
				var type = typeNode[0].firstChild.nodeValue
			
			if (type.indexOf("Double") != -1)
			{
				if (isNaN(parseFloat(input)))
					return null;
				else
					return true;
			}
			else if (type.indexOf("Long") != -1)
			{
				if (isNaN(parseFloat(input)))
					return null;
				else
					return true;
			}
			else if (type.indexOf("Boolean") != -1)
			{
				if (parseFloat(str) == 1 || parseFloat(input) == 0)
					return null;
				else
					return true;
			}
			else
				return true;
		}
		
		function buildEdit(para)
		{
			var ctrlDiv = document.createElement("div");
			var nameNode = para.getElementsByTagName("Name");
			var typeNode = para.getElementsByTagName("type");
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue;
				
			if (typeNode)
				var type = typeNode[0].firstChild.nodeValue;

			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
				
			if (type == "FeatureClass")
				name = name + "[FeatureName]";

			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			input.style.width = "30%";
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(input);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function()
			{
				if (!Validate(para, input.value))
					return null;
				return input.value;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildSQLEdit(para)
		{
			var ctrlDiv = document.createElement("div");
			var nameNode = para.getElementsByTagName("Name");
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue + " ";
			
			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
			
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			input.style.width = "30%";
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(input);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function()
			{
				if (!Validate(para, input.value))
					return null;

				return input.value;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildCheckList(para)
		{
			var ctrlDiv = document.createElement("div");
			var select = document.createElement("select");
			select.setAttribute("multiple", "1");
			select.style.width = "95%";
			var name = para.getElementsByTagName("Name")[0].firstChild.nodeValue;
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;

			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			var dataNode = para.getElementsByTagName("Data");
			
			if (dataNode && dataNode.length > 0)
				var data = dataNode[0].firstChild.nodeValue

			var opt = data.split("|");
			for (var o = 0 ; o < opt.length ; o++)
			{
				var optsElem = new Option(opt[o]);
				select.options.add(optsElem);
			}
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(select);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function() 
			{
				var str = "";
				for (var i = 0 ; i < select.options.length ; i++)
				{
					if (select.options.item(i).selected)
						str = str + select.options.item(i).text + "|";
				}
				str = str.slice(0, str.length - 1);
				if (optional != "True" && str == "")
					return null;

				return str;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		function buildFolderEdit(para)
		{
			var ctrlDiv = document.createElement("div");
			var nameNode = para.getElementsByTagName("Name");
			
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue + " ";
			
			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue
			
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
			
			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			input.style.width = "30%";
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(input);
			cons.push(ctrlDiv);
			ctrlDiv.toParaStr = function()
			{
				if (!Validate(para, input.value))
					return null;
				return input.value;
			};
			ctrlDiv.destructor = function()
			{
			};
			return ctrlDiv;
		}
		
		
		function buildPointsList(para)
		{
			var status = 0;
			var mps = [];
			var pts = [];
			var ctrlDiv = document.createElement("div");
			var pointList = document.createElement("select");
			
			var addPointBtn = document.createElement("button");
			addPointBtn.style.backgroundColor = "#FFF";
			addPointBtn.style.border = "1px solid #555555";
			addPointBtn.style.marginTop = "10px";
			
			var removePointBtn = document.createElement("button");
			removePointBtn.style.marginLeft = "10px";
			removePointBtn.style.backgroundColor = "#FFF";
			removePointBtn.style.border = "1px solid #555555";
			removePointBtn.style.marginTop = "10px";
			
			var startAddByClick = document.createElement("button");
			startAddByClick.style.backgroundColor = "#FFF";
			startAddByClick.style.border = "1px solid #555555";
			startAddByClick.style.marginTop = "10px";
			
			pointList.setAttribute("multiple", " ");
			pointList.style.width = "80%";
			pointList.style.height = "40%";
			pointList.style.fontSize = "35pt";
			pointList.style.marginTop = "10px";
			var AddInputPoint = function(pt)
			{
				pts.push(pt);
				var op = new Option("( " + pt.X.toFixed(4) + " , " + pt.Y.toFixed(4) + " )");
				pointList.options.add(op);
				var mp = new Point(pMapBase);
				mp.putFillColor(fillColor);
				mp.putLineColor(lineColor);
				mp.SetPoint(pt);
				mps.push(mp);
				pMapBase.inputGeoms.push(mp);
			};
			var addPoint = function(e) 
			{
				var pos = pMapBase.getCursorPosition(e);
				var pt = pMapBase.ToMapPoint(pos.X, pos.Y);
				AddInputPoint(pt);
			};
			startAddByClick.innerHTML = "Add Points By clicking";
			startAddByClick.onclick = function() 
			{
				if (!status)
				{
					AttachEvent(hpack, "click", addPoint);
					status = 1;
					startAddByClick.innerHTML = "Done";
				} 
				else
				{
					DetachEvent(hpack, "click", addPoint);
					status = 0;
					startAddByClick.innerHTML = "Add Points By clicking";
				}
			};
			removePointBtn.onclick = function(e)
			{
				pointList.innerHTML = "";
				for (var p = 0 ; p < mps.length ; p++)
					mps[p].Destroy();
				mps = [];
				pts = [];
			};
			removePointBtn.innerHTML = "Clear Points";
			addPointBtn.onclick = function(e)
			{
				if (!xField.value || !yField.value)
				{
					alert("X and Y should not be empty");
					return;
				}
				if (isNaN(parseFloat(xField.value)) || isNaN(parseFloat(yField.value)))
				{
					alert("X and Y should be a number");
					return;
				}
				AddInputPoint(new MapPoint(parseFloat(xField.value), parseFloat(yField.value)));
			};
			addPointBtn.innerHTML = "Add Point";
			var xField = document.createElement("input");
			var yField = document.createElement("input");
			var xText = document.createTextNode("X : ");
			var yText = document.createTextNode("Y : ");
			xField.setAttribute("type", "text");
			yField.setAttribute("type", "text");
			xField.style.width = "30%";
			yField.style.width = "30%";
			
			var nameNode = para.getElementsByTagName("Name");
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue;
			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;
			
			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";
				
			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(xText);
			ctrlDiv.appendChild(xField);
			ctrlDiv.appendChild(yText);
			ctrlDiv.appendChild(yField);
			ctrlDiv.appendChild(addPointBtn);
			ctrlDiv.appendChild(removePointBtn);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(pointList);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(startAddByClick);
			cons.push(ctrlDiv);
			
			ctrlDiv.toParaStr = function()
			{
				var str = pts.length < 2 ? "POINT" : "MULTIPOINT(";
				if (optional != "True" && pts.length < 1)
					return null;
				for (var i = 0 ; i < pts.length ; i++)
				{
					var ptStr = pts[i].X + " " + pts[i].Y;
					ptStr = "(" + ptStr + ")";
					str = str + ptStr;
					if (i != pts.length - 1)
						str = str + ",";
				}
				if (pts.length > 1)
					str = str + ")";
				return str;
			};
			ctrlDiv.destructor = function()
			{
				DetachEvent(hpack, "click", addPoint);
			};
			return ctrlDiv;
		}
		
		function buildLineStringList(para)
		{
			var status = 0;
			var lineGeom = null;
			var pts = [];
			var ctrlDiv = document.createElement("div");
			var pointList = document.createElement("select");
			var addPointBtn = document.createElement("button");
			addPointBtn.style.backgroundColor = "#FFF";
			addPointBtn.style.border = "1px solid #555555";
			addPointBtn.style.marginTop = "10px";
			
			var removePointBtn = document.createElement("button");
			removePointBtn.style.marginLeft = "10px";
			removePointBtn.style.backgroundColor = "#FFF";
			removePointBtn.style.border = "1px solid #555555";
			removePointBtn.style.marginTop = "10px";
			
			var startAddByClick = document.createElement("button");
			startAddByClick.style.backgroundColor = "#FFF";
			startAddByClick.style.border = "1px solid #555555";
			startAddByClick.style.marginTop = "10px";
			
			pointList.setAttribute("multiple", " ");
			pointList.style.width = "40%";
			pointList.style.marginTop = "10px";
			var AddInputPoint = function(pt)
			{
				pts.push(pt);
				var op = new Option("( " + pt.X.toFixed(4) + " , " + pt.Y.toFixed(4) + " )");
				pointList.options.add(op);
				if (lineGeom)
				{
					lineGeom.AddPoint(pt);
					lineGeom.RebuildElement();
				}
				else
				{
					lineGeom = new Polyline(pMapBase);
					lineGeom.putLineColor(lineColor);
					lineGeom.AddPoint(pt);
					pMapBase.inputGeoms.push(lineGeom);
				}
			};
			var addPoint = function(e)
			{
				var pos = pMapBase.getCursorPosition(e);
				var pt = pMapBase.ToMapPoint(pos.X, pos.Y);
				AddInputPoint(pt);
			};
			startAddByClick.innerHTML = "Add Points By clicking";
			startAddByClick.onclick = function()
			{
				if (!status)
				{
					AttachEvent(hpack, "click", addPoint);
					status = 1;
					startAddByClick.innerHTML = "Done";
				}
				else
				{
					DetachEvent(hpack, "click", addPoint);
					status = 0;
					startAddByClick.innerHTML = "Add Points By clicking";
				}
			};
			removePointBtn.onclick = function(e)
			{
				pointList.innerHTML = "";
				if (lineGeom) 
					lineGeom.Destroy();
				lineGeom = null;
				pts = [];
			};
			removePointBtn.innerHTML = "Clear Points";
			addPointBtn.onclick = function(e)
			{
				if (!xField.value || !yField.value)
				{
					alert("X and Y should not be empty");
					return;
				}
				if (isNaN(parseFloat(xField.value)) || isNaN(parseFloat(yField.value)))
				{
					alert("X and Y should be a number");
					return;
				}
				var op = new Option(xField.value + " " + yField.value);
				AddInputPoint(new MapPoint(parseFloat(xField.value), parseFloat(yField.values)));
			};
			addPointBtn.innerHTML = "Add Point";
			var xField = document.createElement("input");
			var yField = document.createElement("input");
			var xText = document.createTextNode("X : ");
			var yText = document.createTextNode("Y : ");
			xField.setAttribute("type", "text");
			yField.setAttribute("type", "text");
			xField.style.width = "30%";
			yField.style.width = "30%";
			var nameNode = para.getElementsByTagName("Name");
			if (nameNode)
				var name = nameNode[0].firstChild.nodeValue;
			var input = document.createElement("input");
			var optionalNode = para.getElementsByTagName("Optional");
			
			if (optionalNode.length > 0)
				var optional = para.getElementsByTagName("Optional")[0].firstChild.nodeValue;

			if (optional == "True")
				name = name + " (Optional)";
			else
				name = name + " (Required)";

			var nameText = document.createTextNode(name);
			input.setAttribute("type", "text");
			ctrlDiv.appendChild(nameText);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(xText);
			ctrlDiv.appendChild(xField);
			ctrlDiv.appendChild(yText);
			ctrlDiv.appendChild(yField);
			ctrlDiv.appendChild(addPointBtn);
			ctrlDiv.appendChild(removePointBtn);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(pointList);
			ctrlDiv.appendChild(document.createElement("br"));
			ctrlDiv.appendChild(startAddByClick);
			cons.push(ctrlDiv);
			
			ctrlDiv.toParaStr = function()
			{
				if (optional != "True" && pts.length < 1)
					return null;
				var str = "LINESTRING(";
				for (var i = 0;i < pts.length;i++)
				{
					var ptStr = pts[i].X + " " + pts[i].Y;
					str = str + ptStr;
					if (i != pts.length - 1)
					  str = str + ",";
				}
				str = str + ")";
				return str;
			};
			ctrlDiv.destructor = function()
			{
				DetachEvent(hpack, "click", addPoint);
			};
			return ctrlDiv;
		};
		
	}
}