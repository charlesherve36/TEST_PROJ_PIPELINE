(function()
{
	sg.controls.AttributeInspector = sg.controls.ControlBase.extend(
	{
		build_: function()
		{
			var that = this;
			this.table.innerHTML = "";
			
			var select = this.getSelect();
			if (!select)
				return;
			
			var layer = this.layerInfos.featureLayer;
			var fields = layer.getFields();
			
			if (fields)
			{
				fields.forEach(function(field)
				{
					var editable = this.layerInfos.editable;
					var row = this.table.insertRow(-1);
					var nameCol = row.insertCell(-1);
					sg.addClass(nameCol, "name-col");
					var nameText = document.createElement("span");
					nameText.innerHTML = field + ":";
					nameCol.appendChild(nameText);
					var valueCol = row.insertCell(-1);
					sg.addClass(valueCol, "value-col");
					var valueText = document.createElement("input");
					valueText.value = select.attributes[field];
					
					if (this.layerInfos.fieldInfos)
					{
						for (var i = 0 ; i < this.layerInfos.fieldInfos.length ; i++)
						{
							if (this.layerInfos.fieldInfos[i].fieldName == field)
								editable = this.layerInfos.fieldInfos[i].editable;
						}
					}
					if (!editable)
						valueText.setAttribute("readonly", "");
					
					AttachEvent(valueText, "input", function(fieldName, feature)
					{
						return function(e)
						{
							that.trigger("attribute-change", {feature: feature, fieldName: field, fieldValue: e.target.value});
						};
					}(field, select));
					valueCol.appendChild(valueText);
				}, this);
			}
		},
		setSelectIndex: function()
		{
			if (!this.selects)
				return null;
			
			if (typeof this.selectIndex != "number")
				this.selectIndex = 0;
			else if (idx < 0)
				this.selectIndex = 0;
			else if (ids > this.selects.length - 1)
				this.selectIndex = this.selects.length - 1;
			else
				this.selectIndex = idx;
		},
		getSelect: function()
		{
			if (!this.selects && typeof this.selectIndex != "number")
				return null;
			return this.selects[this.selectIndex];
		},
		first: function()
		{
			this.setSelectIndex(0);
			var select = this.selects[this.selectIndex];
			if (select)
			{
				this.build_();
				this.trigger("next", {feature: select});
			}
		},
		last: function()
		{
			if (!this.selects)
				return;
			this.setSelectIndex(this.selects.length - 1);
			var select = this.getSelect();
			if (select)
			{
				this.build_();
				this.trigger("next", {feature:select});
			}
		},
		previous: function()
		{
			this.setSelectIndex(this.selectIndex - 1);
			var select = this.getSelect();
			if (select)
			{
				this.build_();
				this.trigger("next", {feature: select});
			}
		},
		next: function()
		{
			this.setSelectIndex(this.selectIndex + 1);
			var select = this.getSelect();
			if (select)
			{
				this.build_();
				this.trigger("next", {feature:select});
			}
		},
		initialize: function(param, srcNode)
		{
			var that = this;
			sg.controls.ControlBase.prototype.initialize.apply(this, arguments);
			this.param = param;
			sg.addClass(this.node, "attribute-inspector");
			this.table = document.createElement("table");
			this.layerInfos = param.layerInfos;
			
			var layer = this.layerInfos.featureLayer;
			layer.on("selection-complete", function(e)
			{
				that.selects = layer.getSelectedFeatures();
				that.setSelectIndex(0);
				that.build_();
			});
			this.node.appendChild(this.table);
			var hr = document.createElement("hr");
			this.navBar = document.createElement("div");
			sg.addClass(this.navBar, "nav-bar");
			var deleteBtn = document.createElement("button");
			deleteBtn.innerHTML = "Delete";
			this.deleteButton = deleteBtn;
			AttachEvent(deleteBtn, "click", function()
			{
				var select = that.getSelect();
				if (select)
					that.trigger("delete", {feature:select});
			});
			var nextButton = document.createElement("button");
			nextButton.innerHTML = "Next";
			this.nextButton = nextButton;
			AttachEvent(nextButton, "click", function()
			{
				that.next();
			});
			var previousButton = document.createElement("button");
			previousButton.innerHTML = "Previous";
			this.previousButton = previousButton;
			AttachEvent(previousButton, "click", function()
			{
				that.previous();
			});
			var firstButton = document.createElement("button");
			firstButton.innerHTML = "First";
			this.firstButton = firstButton;
			AttachEvent(firstButton, "click", function()
			{
				that.first();
			});
			var lastButton = document.createElement("button");
			lastButton.innerHTML = "Last";
			this.lastButton = lastButton;
			
			AttachEvent(lastButton, "click", function()
			{
				that.last();
			});
			this.node.appendChild(hr);
			this.navBar.appendChild(firstButton);
			this.navBar.appendChild(previousButton);
			this.navBar.appendChild(nextButton);
			this.navBar.appendChild(lastButton);
			this.navBar.appendChild(deleteBtn);
			this.node.appendChild(this.navBar);
		},
		events:["attribute-change", "delete", "next"]
	});
})();