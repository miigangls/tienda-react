# Mi Tienda — Tienda con carrito en React 0.14

Tienda con catálogo de productos y carrito de compras hecha con **React 0.14** (`React.createClass` y JSX compilado en el navegador con Babel 5), contra una API en **Node.js + Express** con **MySQL**.

## Stack

- **React 0.14** + ReactDOM (CDN de cdnjs)
- **Babel 5** (`browser.min.js`) para el JSX en el navegador
- **Node.js** + **Express 4.13**
- **MySQL 5.6**
- **Bootstrap 3.3** (CDN)
- **Docker** (opcional, para correrla hoy)

## Estructura

```
├── config/
│   └── db.js            # Pool de conexiones MySQL
├── routes/
│   ├── productos.js     # Catálogo (/api/productos)
│   └── compras.js       # Checkout: registra la compra y descuenta stock
├── public/
│   ├── index.html       # Punto de montaje de React
│   ├── js/tienda.jsx    # Componentes: Producto, Carrito, Tienda
│   └── css/style.css
├── tienda.sql           # Dump de la base de datos (con datos de ejemplo)
├── server.js
└── package.json
```

## Configuración

```bash
cp .env.example .env
```

> Sin Docker usa `DB_HOST=127.0.0.1`. El dump `tienda.sql` sí va en el repo.

## Correr con Docker

```bash
docker compose up -d --build
```

| Servicio   | URL                    |
|------------|------------------------|
| Tienda     | http://localhost:8113/ |
| phpMyAdmin | http://localhost:8114/ |
| MySQL      | localhost:3324         |

## API

| Método | Ruta            | Descripción                                  |
|--------|-----------------|----------------------------------------------|
| GET    | /api/productos  | Catálogo de productos                        |
| POST   | /api/compras    | Registra la compra y descuenta el stock      |
