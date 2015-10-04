/*=============================================
Rutas del catálogo de productos
=============================================*/

var express = require('express');
var router = express.Router();

var db = require('../config/db');

// Catálogo de productos
router.get('/', function(req, res){

	db.query('SELECT * FROM productos ORDER BY nombre ASC', function(err, rows){

		if(err){
			return res.status(500).json({ error: err.message });
		}

		res.json(rows);

	});

});

module.exports = router;
