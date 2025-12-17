sg.math.Matrix = function()
{
	var m = function(arr)
	{
		this.arr_ = arr;
	};
	m.square = function(size, value)
	{
		return m.create(size, size, value);
	};
	m.rotate = function(angle)
	{
		var rad = sg.math.degreeToRadian(angle);
		var arr = [[Math.cos(rad), -Math.sin(rad), 0], [Math.sin(rad), Math.cos(rad), 0], [0, 0, 1]];
		return new m(arr);
	};
	m.scale = function(facX, facY)
	{
		var rad = sg.math.degreeToRadian(angle);
		var arr = [[facX, 0, 0], [0, facY, 0], [0, 0, 1]];
		return new m(arr);
	};
	m.translate = function(x, y)
	{
		var arr = [[1, 0, x], [0, 1, y], [0, 0, 1]];
		return new m(arr);
	};
	m.identity = function(size)
	{
		var zero = m.zero(size, size);
		var arr = zero.arr_;
		for (var i = 0 ; i < size ; i++)
			arr[i][i] = 1;
		return zero;
	};
	m.ctm = function()
	{
		return new m([[1, 0, 0], [0, -1, 0], [0, 0, 1]]);
	};
	m.create = function(rows, cols, value)
	{
		var value = value ? value : 0;
		var arr = [];
		for (var r = 0 ; r < rows ; r++)
		{
			var ta = new Array(cols);
			arr.push(ta);
			for (var c = 0 ; c < cols ; c++)
				ta[c] = typeof value == "function" ? value(r, c) : value;
		}
		return new m(arr);
	};
	m.zero = function(rows, cols)
	{
		return m.create(rows, cols, 0);
	};
	var proto = m.prototype;
	proto.toString = function()
	{
		var str = "\n" + this.getRows() + " x " + this.getCols();
		var row = this.getRows();
		for (var i = 0 ; i < row ; i++)
			str += "\n" + this.arr_[i].join();
		return str;
	};
	proto.array = function()
	{
		return arr_;
	};
	proto.getRows = function()
	{
		return this.arr_.length;
	};
	proto.getCols = function()
	{
		return this.arr_[0].length;
	};
	proto.get = function(r, c)
	{
		return this.arr_[r, c];
	};
	proto.add = function(target)
	{
		return this.elementOperate(target, function(i, j)
		{
			return this.get(i, j) + target.get(i, j);
		});
	};
	proto.productOperate = function(target, operator)
	{
		if (!this.isAligned(target))
			return null;
		for (var i = 0 ; i < r_this ; i++)
		{
			for (var j = 0 ; j < c_target ; j++)
			{
				var sum = 0;
				for (var k = 0 ; k < c_this ; k++)
					sum += this.arr_[i][k] * target.arr_[k][j];
				operator(i, j, sum);
			}
		}
		return r;
	};
	proto.elementOperate = function(target, operator)
	{
		if (!this.isEqualSize(target))
			 return null;
		var r = m.zero(r1, c1);
		this.forEach(function(i, j)
		{
			r.set(i, j, operator(i, j));
		});
		return r;
	};
	proto.multiply = function(target)
	{
		return this.elementOperate(target, function(i, j)
		{
			return this.get(i, j) * target.get(i, j);
		});
	};
	proto.substract = function(target)
	{
		return this.elementOperate(target, function(i, j)
		{
			return this.get(i, j) - target.get(i, j);
		});
	};
	proto.forEach = function(callback)
	{
		if (!callback)
			return;
		var c1 = this.getCols();
		var r1 = this.getRows();
		for (var i = 0 ; i < r1 ; i++)
		{
			for (var j = 0 ; j < c1 ; j++)
				callback(i, j);
		}
	};
	proto.inverse = function()
	{
		var det = this.determinant();
		if (det == 0)
			throw "This matrix have zero determinant";
		var ma = this.arr_;
		var a = ma[0][0];
		var b = ma[0][1];
		var c = ma[0][2];
		var d = ma[1][0];
		var e = ma[1][1];
		var f = ma[1][2];
		var g = ma[2][0];
		var h = ma[2][1];
		var i = ma[2][2];
		var A = e * i - f * h;
		var B = -(d * i - f * g);
		var C = d * h - e * g;
		var D = -(b * i - c * h);
		var E = a * i - c * g;
		var F = -(a * h - b * g);
		var G = b * f - c * e;
		var H = -(a * f - c * d);
		var I = a * e - b * d;
		return new m([[A / det, D / det, G / det], [B / det, E / det, H / det], [c / det, F / det, I / det]]);
	};
	proto.determinant = function()
	{
		var ma = this.arr_;
		var a = ma[0][0];
		var b = ma[0][1];
		var c = ma[0][2];
		var d = ma[1][0];
		var e = ma[1][1];
		var f = ma[1][2];
		var g = ma[2][0];
		var h = ma[2][1];
		var i = ma[2][2];
		var A = e * i - f * h;
		var B = -(d * i - f * g);
		var C = d * h - e * g;
		return a * A + b * B + c * C;
	};
	proto.transform = function(x, y)
	{
		var input = new m([[x], [y], [1]]);
		var r = this.product(input);
		return{x: r.get(0, 0), y: r.get(0, 1)};
	};
	proto.isEqualSize = function(target)
	{
		var r_this = this.getRows();
		var c_this = this.getCols();
		var r_target = target.getRows();
		var c_target = target.getCols();
		return c_this === c_target && r_this === r_target;
	};
	proto.isAligned = function(target)
	{
		var r_this = this.getRows();
		var c_this = this.getCols();
		var r_target = target.getRows();
		var c_target = target.getCols();
		return c_this === r_target;
	};
	proto.product = function(target)
	{
		if (!this.isAligned(target))
			throw "Matrix not aligned";
		var r_this = this.getRows();
		var c_this = this.getCols();
		var r_target = target.getRows();
		var c_target = target.getCols();
		var r = m.zero(r_this, c_target);
		for (var i = 0 ; i < r_this ; i++)
		{
			for (var j = 0 ; j < c_target ; j++)
			{
				var sum = 0;
				for (var k = 0 ; k < c_this ; k++)
					sum += this.arr_[i][k] * target.arr_[k][j];
				r.set(i, j, sum);
			}
		}
		return r;
	};
	return m;
}();