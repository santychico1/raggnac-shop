// ============================================================================
// CartContext: estado global del carrito.
// API expuesta:
//   const { items, agregar, quitar, cambiarCantidad, vaciar,
//           total, cantidadTotal, abrirCarrito, cerrarCarrito, carritoAbierto } = useCart();
// Persistencia: localStorage, para que el cliente no pierda el carrito al recargar.
//
// IMPORTANTE: todas las acciones están memoizadas con useCallback para que
// puedan usarse seguras en useEffect deps sin generar loops infinitos.
// ============================================================================

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';

const STORAGE_KEY = 'raggnac-cart-v1';

const CartContext = createContext(null);

function cargarInicial() {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'agregar': {
      const { producto, cantidad = 1 } = action;
      const existente = state.find((it) => it.id === producto.id);
      if (existente) {
        const nuevaCantidad = Math.min(
          existente.cantidad + cantidad,
          producto.stock ?? Infinity,
        );
        return state.map((it) =>
          it.id === producto.id ? { ...it, cantidad: nuevaCantidad } : it,
        );
      }
      return [
        ...state,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          stock: producto.stock,
          imageUrl: producto.imageUrl,
          cantidad: Math.min(cantidad, producto.stock ?? Infinity),
        },
      ];
    }
    case 'quitar':
      return state.filter((it) => it.id !== action.id);
    case 'cambiarCantidad': {
      const { id, cantidad } = action;
      if (cantidad <= 0) return state.filter((it) => it.id !== id);
      return state.map((it) =>
        it.id === id ? { ...it, cantidad: Math.min(cantidad, it.stock ?? Infinity) } : it,
      );
    }
    case 'sincronizarStock': {
      const { productosVigentes } = action;
      return state
        .map((it) => {
          const p = productosVigentes.find((x) => x.id === it.id);
          if (!p) return null;
          return {
            ...it,
            nombre: p.nombre,
            precio: p.precio,
            stock: p.stock,
            imageUrl: p.imageUrl,
            cantidad: Math.min(it.cantidad, p.stock ?? 0),
          };
        })
        .filter((it) => it && it.cantidad > 0);
    }
    case 'vaciar':
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, undefined, cargarInicial);
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const total = useMemo(
    () => items.reduce((acc, it) => acc + it.precio * it.cantidad, 0),
    [items],
  );
  const cantidadTotal = useMemo(
    () => items.reduce((acc, it) => acc + it.cantidad, 0),
    [items],
  );

  const abrirCarrito = useCallback(() => setCarritoAbierto(true), []);
  const cerrarCarrito = useCallback(() => setCarritoAbierto(false), []);

  const agregar = useCallback((producto, cantidad = 1) => {
    dispatch({ type: 'agregar', producto, cantidad });
    setCarritoAbierto(true);
  }, []);

  const quitar = useCallback((id) => dispatch({ type: 'quitar', id }), []);

  const cambiarCantidad = useCallback(
    (id, cantidad) => dispatch({ type: 'cambiarCantidad', id, cantidad }),
    [],
  );

  const sincronizarStock = useCallback(
    (productosVigentes) => dispatch({ type: 'sincronizarStock', productosVigentes }),
    [],
  );

  const vaciar = useCallback(() => dispatch({ type: 'vaciar' }), []);

  const value = useMemo(() => ({
    items,
    total,
    cantidadTotal,
    carritoAbierto,
    abrirCarrito,
    cerrarCarrito,
    agregar,
    quitar,
    cambiarCantidad,
    sincronizarStock,
    vaciar,
  }), [
    items, total, cantidadTotal, carritoAbierto,
    abrirCarrito, cerrarCarrito, agregar, quitar, cambiarCantidad, sincronizarStock, vaciar,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
