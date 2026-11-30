# Raggnac Shop

Tienda online para un taller de GNC de Tucumán. Los clientes ven el catálogo, arman el carrito y mandan el pedido por WhatsApp; el dueño maneja productos, stock y pedidos desde un panel de administración.

## Funcionalidades

- Catálogo público por categorías, actualizado en tiempo real: si el admin cambia un precio o el stock, se ve en la tienda sin recargar.
- Carrito persistente que se ajusta solo si un producto se queda sin stock o se desactiva.
- Checkout sin registro: el pedido se guarda en Firestore y se abre WhatsApp con el resumen.
- El stock se descuenta en una transacción: si algún producto no alcanza, no se registra el pedido.
- Panel de admin con login: ABM de productos y categorías, y seguimiento de pedidos por estado.
- Reglas de Firestore: lectura pública del catálogo y escritura solo para el admin.

## Stack

React 18, Vite, Tailwind CSS, React Router, Firebase (Firestore, Auth y Hosting).

## Estructura

```
src/
  components/   navbar, tarjetas de producto, carrito, etc.
  context/      estado global del carrito y de la sesión
  pages/        tienda, checkout, login y panel de admin
  services/     acceso a Firestore y autenticación
  utils/        formato de precios y link de WhatsApp
scripts/seed.mjs   carga inicial de categorías y productos
```

## Correrlo en local

1. Crear un proyecto en Firebase con Authentication (email/contraseña) y Firestore.
2. Copiar `.env.example` a `.env` y completar los datos del proyecto.
3. En `firestore.rules`, poner el mismo email de admin que en `VITE_ADMIN_EMAIL` y subir las reglas.

```bash
npm install
npm run dev     # http://localhost:5173
npm run seed    # opcional: productos de ejemplo
```

Para publicarla: `npm run build` y `firebase deploy --only hosting`.
