/*=============================================
Servidor de la tienda
=============================================*/

var express = require('express');
var bodyParser = require('body-parser');

var productos = require('./routes/productos');
var compras = require('./routes/compras');

var app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(express.static('public'));

app.use('/api/productos', productos);
app.use('/api/compras', compras);

var puerto = process.env.PORT || 3000;

app.listen(puerto, function(){
	console.log('Tienda corriendo en el puerto ' + puerto);
});
