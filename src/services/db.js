// ============================================================================
// Capa de servicios sobre Firestore.
// Toda interacción con la DB pasa por acá — no acceder a Firestore directo
// desde los componentes para que el día de mañana se pueda cambiar el backend
// sin tocar la UI.
// ============================================================================

import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  runTransaction,
  increment,
} from 'firebase/firestore';

import { db } from '../firebaseConfig';

// ---------- Colecciones ----------
const colProductos  = collection(db, 'productos');
const colCategorias = collection(db, 'categorias');
const colPedidos    = collection(db, 'pedidos');

// ============================================================================
// CATEGORÍAS
// ============================================================================

export async function listarCategorias() {
  const snap = await getDocs(query(colCategorias, orderBy('orden', 'asc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export function suscribirCategorias(callback) {
  // Real-time. Devuelve unsubscribe.
  return onSnapshot(query(colCategorias, orderBy('orden', 'asc')), (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export async function crearCategoria({ nombre, slug, orden = 0, icono = '' }) {
  const ref = await addDoc(colCategorias, { nombre, slug, orden, icono });
  return ref.id;
}

export async function eliminarCategoria(id) {
  await deleteDoc(doc(db, 'categorias', id));
}

// ============================================================================
// PRODUCTOS
// ============================================================================

/**
 * Listado público (one-shot). Para real-time usar suscribirProductos().
 * @param {{ categoriaId?: string, soloActivos?: boolean }} opts
 */
export async function listarProductos(opts = {}) {
  const { categoriaId, soloActivos = true } = opts;
  const filtros = [];
  if (soloActivos) filtros.push(where('activo', '==', true));
  if (categoriaId) filtros.push(where('categoriaId', '==', categoriaId));
  const q = query(colProductos, ...filtros, orderBy('nombre', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Suscripción real-time. Devuelve función unsubscribe.
 * Si admin cambia un precio/stock, el cliente lo ve al instante.
 */
export function suscribirProductos(callback, opts = {}) {
  const { categoriaId, soloActivos = true } = opts;
  const filtros = [];
  if (soloActivos) filtros.push(where('activo', '==', true));
  if (categoriaId) filtros.push(where('categoriaId', '==', categoriaId));
  const q = query(colProductos, ...filtros, orderBy('nombre', 'asc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

/** Todos los productos (admin) — incluye inactivos. */
export function suscribirProductosAdmin(callback) {
  const q = query(colProductos, orderBy('nombre', 'asc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export async function obtenerProducto(id) {
  const ref = doc(db, 'productos', id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Crea un producto. Campos requeridos: nombre, precio, stock, categoriaId.
 */
export async function crearProducto(data) {
  const payload = normalizarProducto(data);
  const ref = await addDoc(colProductos, {
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function actualizarProducto(id, data) {
  const payload = normalizarProducto(data);
  await updateDoc(doc(db, 'productos', id), {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

/** Cambio rápido de precio (botón inline en la tabla admin). */
export async function actualizarPrecio(id, precio) {
  const valor = Number(precio);
  if (!Number.isFinite(valor) || valor < 0) {
    throw new Error('Precio inválido');
  }
  await updateDoc(doc(db, 'productos', id), {
    precio: valor,
    updatedAt: serverTimestamp(),
  });
}

/** Cambio rápido de stock (botón inline). */
export async function actualizarStock(id, stock) {
  const valor = Number(stock);
  if (!Number.isInteger(valor) || valor < 0) {
    throw new Error('Stock inválido');
  }
  await updateDoc(doc(db, 'productos', id), {
    stock: valor,
    updatedAt: serverTimestamp(),
  });
}

export async function eliminarProducto(id) {
  await deleteDoc(doc(db, 'productos', id));
}

function normalizarProducto(data) {
  const nombre = (data.nombre || '').trim();
  const descripcion = (data.descripcion || '').trim();
  const categoriaId = (data.categoriaId || '').trim();
  const imageUrl = (data.imageUrl || '').trim();
  const precio = Number(data.precio);
  const stock = Number(data.stock);
  const activo = data.activo !== false;

  if (!nombre) throw new Error('El nombre es obligatorio');
  if (!Number.isFinite(precio) || precio < 0) throw new Error('Precio inválido');
  if (!Number.isInteger(stock) || stock < 0) throw new Error('Stock inválido');

  return { nombre, descripcion, precio, stock, categoriaId, imageUrl, activo };
}

// ============================================================================
// PEDIDOS
// ============================================================================

/**
 * Crea un pedido y descuenta stock de cada producto **atómicamente**.
 * Si algún producto no tiene stock suficiente, falla todo y no se cobra ni guarda nada.
 *
 * @param {{
 *   cliente: { nombre, telefono, email?, vehiculo?, patente? },
 *   items: Array<{ productoId, cantidad }>,  // cantidad >= 1
 *   notas?: string,
 *   metodoContacto?: 'whatsapp' | 'email'
 * }} pedido
 * @returns {Promise<{ id: string, total: number, items: Array }>}
 */
export async function crearPedido(pedido) {
  if (!pedido?.cliente?.nombre || !pedido?.cliente?.telefono) {
    throw new Error('Faltan datos del cliente');
  }
  if (!Array.isArray(pedido.items) || pedido.items.length === 0) {
    throw new Error('El carrito está vacío');
  }

  const itemsLimpios = pedido.items.map((i) => ({
    productoId: String(i.productoId),
    cantidad: Math.max(1, Math.floor(Number(i.cantidad) || 1)),
  }));

  // Transacción: leer todos los productos, validar stock, escribir descuento y pedido.
  const resultado = await runTransaction(db, async (tx) => {
    const refs = itemsLimpios.map((i) => doc(db, 'productos', i.productoId));
    const snaps = await Promise.all(refs.map((r) => tx.get(r)));

    const itemsCompletos = [];
    let total = 0;

    for (let i = 0; i < snaps.length; i++) {
      const snap = snaps[i];
      if (!snap.exists()) {
        throw new Error(`Producto ${itemsLimpios[i].productoId} no existe`);
      }
      const data = snap.data();
      const cantidad = itemsLimpios[i].cantidad;
      if ((data.stock ?? 0) < cantidad) {
        throw new Error(`Stock insuficiente de "${data.nombre}". Disponible: ${data.stock}`);
      }
      const subtotal = data.precio * cantidad;
      total += subtotal;
      itemsCompletos.push({
        productoId: refs[i].id,
        nombre: data.nombre,
        precio: data.precio,
        cantidad,
        subtotal,
      });
    }

    // Descontar stock
    for (let i = 0; i < refs.length; i++) {
      tx.update(refs[i], { stock: increment(-itemsLimpios[i].cantidad) });
    }

    // Crear pedido
    const pedidoRef = doc(colPedidos);
    tx.set(pedidoRef, {
      cliente: {
        nombre: pedido.cliente.nombre.trim(),
        telefono: pedido.cliente.telefono.trim(),
        email: (pedido.cliente.email || '').trim(),
        vehiculo: (pedido.cliente.vehiculo || '').trim(),
        patente: (pedido.cliente.patente || '').trim(),
      },
      items: itemsCompletos,
      total,
      estado: 'pendiente',
      metodoContacto: pedido.metodoContacto || 'whatsapp',
      notas: (pedido.notas || '').trim(),
      createdAt: serverTimestamp(),
    });

    return { id: pedidoRef.id, total, items: itemsCompletos };
  });

  return resultado;
}

export function suscribirPedidos(callback, { limite = 50 } = {}) {
  const q = query(colPedidos, orderBy('createdAt', 'desc'), limit(limite));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export async function actualizarEstadoPedido(id, estado) {
  const validos = ['pendiente', 'confirmado', 'entregado', 'cancelado'];
  if (!validos.includes(estado)) throw new Error('Estado inválido');
  await updateDoc(doc(db, 'pedidos', id), { estado });
}

export async function eliminarPedido(id) {
  await deleteDoc(doc(db, 'pedidos', id));
}
