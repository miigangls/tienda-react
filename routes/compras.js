/*=============================================
Rutas de las compras (checkout del carrito)
=============================================*/

var express = require('express');
var router = express.Router();

var db = require('../config/db');

// Registrar una compra y descontar el stock
router.post('/', function(req, res){

	var items = req.body.items || [];

	if(items.length === 0){
		return res.status(400).json({ error: 'El carrito está vacío' });
	}

	// Trae los productos del carrito
	var ids = items.map(function(item){ return item.id; });

	db.query('SELECT * FROM productos WHERE id IN (?)', [ids], function(err, productos){

		if(err){
			return res.status(500).json({ error: err.message });
		}

		var total = 0;
		var detalle = [];

		for(var i = 0; i < items.length; i++){

			var producto = null;

			for(var j = 0; j < productos.length; j++){
				if(productos[j].id === items[i].id){
					producto = productos[j];
					break;
				}
			}

			if(!producto){
				return res.status(404).json({ error: 'Producto ' + items[i].id + ' no encontrado' });
			}

			if(producto.stock < items[i].cantidad){
				return res.status(400).json({ error: 'Sin stock suficiente de ' + producto.nombre });
			}

			total += producto.precio * items[i].cantidad;

			detalle.push({
				id: producto.id,
				cantidad: items[i].cantidad,
				precio: producto.precio
			});

		}

		// Guarda la compra
		db.query('INSERT INTO compras SET ?', { total: total }, function(err, result){

			if(err){
				return res.status(500).json({ error: err.message });
			}

			var compraId = result.insertId;

			detalle.forEach(function(item){

				db.query('INSERT INTO compra_items SET ?', {
					compra_id: compraId,
					producto_id: item.id,
					cantidad: item.cantidad,
					precio: item.precio
				});

				db.query('UPDATE productos SET stock = stock - ? WHERE id = ?', [item.cantidad, item.id]);

			});

			res.status(201).json({
				mensaje: 'Compra registrada',
				compra: compraId,
				total: total
			});

		});

	});

});

module.exports = router;
