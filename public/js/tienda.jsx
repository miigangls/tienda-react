/*=============================================
Tienda con React 0.14
=============================================*/

// Formatea números como moneda
function formatoMoneda(valor){
	return '$ ' + valor.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

var Producto = React.createClass({

	render: function(){

		return (
			<div className="col-sm-4">
				<div className="panel panel-default producto">
					<div className="panel-body">
						<h4>{this.props.producto.nombre}</h4>
						<p className="precio">{formatoMoneda(this.props.producto.precio)}</p>
						<p className="text-muted">Stock: {this.props.producto.stock}</p>
						<button
							className="btn btn-primary btn-block"
							disabled={this.props.producto.stock === 0}
							onClick={this.props.onAgregar}>
							Agregar al carrito
						</button>
					</div>
				</div>
			</div>
		);

	}

});

var Carrito = React.createClass({

	render: function(){

		var unidades = 0;

		this.props.items.forEach(function(item){
			unidades += item.cantidad;
		});

		var encabezado = (
			<span>
				Carrito <span className="badge">{unidades}</span>
			</span>
		);

		if(this.props.items.length === 0){
			return (
				<div className="panel panel-info">
					<div className="panel-heading">{encabezado}</div>
					<div className="panel-body text-muted">El carrito está vacío</div>
				</div>
			);
		}

		var total = 0;

		var filas = this.props.items.map(function(item, i){

			var subtotal = item.precio * item.cantidad;
			total += subtotal;

			return (
				<tr key={i}>
					<td>{item.nombre}</td>
					<td>{item.cantidad}</td>
					<td>{formatoMoneda(subtotal)}</td>
					<td>
						<button className="btn btn-danger btn-xs" onClick={this.props.onQuitar.bind(null, i)}>
							Quitar
						</button>
					</td>
				</tr>
			);

		}, this);

		return (
			<div className="panel panel-info">
				<div className="panel-heading">{encabezado}</div>
				<table className="table">
					<tbody>
						{filas}
						<tr>
							<td colSpan="2"><strong>Total</strong></td>
							<td colSpan="2"><strong>{formatoMoneda(total)}</strong></td>
						</tr>
					</tbody>
				</table>
				<div className="panel-body">
					<button className="btn btn-success btn-block" onClick={this.props.onComprar}>
						Comprar
					</button>
					<button className="btn btn-default btn-block" onClick={this.props.onVaciar}>
						Vaciar carrito
					</button>
				</div>
			</div>
		);

	}

});

var Tienda = React.createClass({

	getInitialState: function(){
		return {
			productos: [],
			carrito: [],
			mensaje: '',
			busqueda: ''
		};
	},

	buscar: function(evento){
		this.setState({ busqueda: evento.target.value });
	},

	componentDidMount: function(){
		this.cargar();
	},

	cargar: function(){

		fetch('/api/productos')
			.then(function(res){ return res.json(); })
			.then(function(productos){
				this.setState({ productos: productos });
			}.bind(this));

	},

	agregar: function(producto){

		var carrito = this.state.carrito.slice();
		var encontrado = false;

		carrito.forEach(function(item){
			if(item.id === producto.id){
				item.cantidad++;
				encontrado = true;
			}
		});

		if(!encontrado){
			carrito.push({
				id: producto.id,
				nombre: producto.nombre,
				precio: producto.precio,
				cantidad: 1
			});
		}

		this.setState({ carrito: carrito, mensaje: '' });

	},

	quitar: function(posicion){

		var carrito = this.state.carrito.slice();
		carrito.splice(posicion, 1);

		this.setState({ carrito: carrito });

	},

	vaciar: function(){
		this.setState({ carrito: [], mensaje: '' });
	},

	comprar: function(){

		var items = this.state.carrito.map(function(item){
			return { id: item.id, cantidad: item.cantidad };
		});

		fetch('/api/compras', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ items: items })
		})
		.then(function(res){ return res.json(); })
		.then(function(respuesta){

			if(respuesta.error){
				this.setState({ mensaje: respuesta.error });
				return;
			}

			this.setState({
				carrito: [],
				mensaje: 'Compra #' + respuesta.compra + ' registrada por ' + formatoMoneda(respuesta.total)
			});

			this.cargar();

		}.bind(this));

	},

	render: function(){

		var busqueda = this.state.busqueda.toLowerCase();

		var visibles = this.state.productos.filter(function(producto){
			return producto.nombre.toLowerCase().indexOf(busqueda) !== -1;
		});

		var productos = visibles.map(function(producto){
			return (
				<Producto
					key={producto.id}
					producto={producto}
					onAgregar={this.agregar.bind(this, producto)} />
			);
		}, this);

		return (
			<div className="row">
				<div className="col-md-8">
					{this.state.mensaje &&
						<div className="alert alert-success">{this.state.mensaje}</div>
					}
					<div className="form-group">
						<input
							type="text"
							className="form-control"
							placeholder="Buscar producto..."
							value={this.state.busqueda}
							onChange={this.buscar} />
					</div>
					{productos}
				</div>
				<div className="col-md-4">
					<Carrito
						items={this.state.carrito}
						onQuitar={this.quitar}
						onComprar={this.comprar}
						onVaciar={this.vaciar} />
				</div>
			</div>
		);

	}

});

ReactDOM.render(<Tienda />, document.getElementById('app'));
