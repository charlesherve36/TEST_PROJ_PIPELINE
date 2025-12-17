var CustomOperation = {};
CustomOperation.Add = sg.OperationBase.extend(
{
	layer: null,
	addedGraphics: null,
	initialize: function(graphicLayer, addedGraphics)
	{
		this.label = "Add Graphics";
		this.type = "Add";
		this.layer = graphicLayer;
		this.addedGraphics = addedGraphics;
	},
	performUndo: function()
	{
		for (var i = 0 ; i < this.addedGraphics.length ; i++)
			this.layer.remove(this.addedGraphics[i]);
	},
	performRedo: function()
	{
		for (var i = 0 ; i < this.addedGraphics.length ; i++)
			this.layer.add(this.addedGraphics[i]);
	}
});