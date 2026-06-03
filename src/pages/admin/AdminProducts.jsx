// Tabla CRUD de productos.
// - Cambio rápido de precio y stock inline (input que guarda al perder foco/Enter).
// - Botón eliminar con confirmación.
// - Modal para crear/editar producto completo.

import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, ImageOff } from 'lucide-react';
import {
  suscribirCategorias,
  suscribirProductosAdmin,
  actualizarPrecio,
  actualizarStock,
  eliminarProducto,
} from '../../services/db';
import { useToast } from '../../components/Toast';
import { formatPrice } from '../../utils/format';
import ProductFormModal from './ProductFormModal';

export default function AdminProducts() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [editando, setEditando] = useState(null);   // producto a editar
  const [modalAbierto, setModalAbierto] = useState(false);
  const { show } = useToast();

  useEffect(() => suscribirCategorias(setCategorias), []);
  useEffect(() => suscribirProductosAdmin(setProductos), []);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return productos;
    return productos.filter(
      (p) => p.nombre?.toLowerCase().includes(q) || p.descripcion?.toLowerCase().includes(q),
    );
  }, [productos, busqueda]);

  const catNombre = (id) => categorias.find((c) => c.id === id)?.nombre || '—';

  const abrirNuevo = () => { setEditando(null); setModalAbierto(true); };
  const abrirEditar = (p) => { setEditando(p); setModalAbierto(true); };

  const eliminar = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`)) return;
    try {
      await eliminarProducto(p.id);
      show('Producto eliminado', 'success');
    } catch (err) {
      show(err.message || 'Error al eliminar', 'error');
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            type="search"
            placeholder="Buscar producto…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <button onClick={abrirNuevo} className="btn-primary">
          <Plus size={18} /> Agregar producto
        </button>
      </div>

      {/* Tabla — desktop */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-4 py-3">Producto</th>
              <th className="text-left px-4 py-3">Categoría</th>
              <th className="text-right px-4 py-3">Precio</th>
              <th className="text-right px-4 py-3">Stock</th>
              <th className="text-center px-4 py-3">Estado</th>
              <th className="text-right px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 && (
              <tr><td colSpan={6} className="text-center text-slate-500 py-10">Sin productos</td></tr>
            )}
            {filtrados.map((p) => (
              <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Thumb url={p.imageUrl} />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{p.nombre}</p>
                      <p className="text-xs text-slate-500 truncate">{p.descripcion}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{catNombre(p.categoriaId)}</td>
                <td className="px-4 py-3 text-right">
                  <PrecioInline producto={p} />
                </td>
                <td className="px-4 py-3 text-right">
                  <StockInline producto={p} />
                </td>
                <td className="px-4 py-3 text-center">
                  {p.activo
                    ? <span className="badge bg-emerald-50 text-emerald-700">Activo</span>
                    : <span className="badge bg-slate-100 text-slate-500">Oculto</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => abrirEditar(p)} className="btn-ghost py-1.5 px-2.5">
                      <Pencil size={14} /> Editar
                    </button>
                    <button onClick={() => eliminar(p)} className="btn-danger">
                      <Trash2 size={14} /> Borrar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards — mobile */}
      <div className="md:hidden space-y-3">
        {filtrados.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-3 flex gap-3">
            <Thumb url={p.imageUrl} size={64} />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-900 truncate">{p.nombre}</p>
              <p className="text-xs text-slate-500">{catNombre(p.categoriaId)}</p>
              <div className="flex items-center gap-2 mt-2 text-sm">
                <PrecioInline producto={p} small />
                <StockInline producto={p} small />
              </div>
              <div className="flex gap-1 mt-2">
                <button onClick={() => abrirEditar(p)} className="btn-ghost py-1 px-2 text-xs">
                  <Pencil size={12} /> Editar
                </button>
                <button onClick={() => eliminar(p)} className="btn-danger">
                  <Trash2 size={12} /> Borrar
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtrados.length === 0 && (
          <p className="text-center text-slate-500 py-10">Sin productos</p>
        )}
      </div>

      {modalAbierto && (
        <ProductFormModal
          producto={editando}
          categorias={categorias}
          onClose={() => setModalAbierto(false)}
        />
      )}
    </div>
  );
}

function Thumb({ url, size = 48 }) {
  return url ? (
    <img src={url} alt="" style={{ width: size, height: size }}
         className="rounded object-cover bg-slate-100 flex-shrink-0" />
  ) : (
    <div style={{ width: size, height: size }}
         className="rounded bg-slate-100 flex-shrink-0 flex items-center justify-center text-slate-300">
      <ImageOff size={size / 2.5} />
    </div>
  );
}

// Cambio rápido de precio: input que se guarda al perder foco o presionar Enter.
function PrecioInline({ producto, small }) {
  const [val, setVal] = useState(producto.precio);
  const [editando, setEditando] = useState(false);
  const { show } = useToast();

  useEffect(() => { setVal(producto.precio); }, [producto.precio]);

  const guardar = async () => {
    setEditando(false);
    if (Number(val) === Number(producto.precio)) return;
    try {
      await actualizarPrecio(producto.id, val);
      show('Precio actualizado', 'success');
    } catch (err) {
      show(err.message, 'error');
      setVal(producto.precio);
    }
  };

  if (!editando) {
    return (
      <button
        onClick={() => setEditando(true)}
        className={`font-semibold text-brand-700 hover:underline ${small ? 'text-sm' : ''}`}
        title="Click para cambiar precio"
      >
        {formatPrice(producto.precio)}
      </button>
    );
  }
  return (
    <input
      autoFocus
      type="number" min="0" step="1"
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onBlur={guardar}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className="w-24 rounded border border-brand-500 px-2 py-1 text-right text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
    />
  );
}

function StockInline({ producto, small }) {
  const [val, setVal] = useState(producto.stock);
  const [editando, setEditando] = useState(false);
  const { show } = useToast();

  useEffect(() => { setVal(producto.stock); }, [producto.stock]);

  const guardar = async () => {
    setEditando(false);
    if (Number(val) === Number(producto.stock)) return;
    try {
      await actualizarStock(producto.id, val);
      show('Stock actualizado', 'success');
    } catch (err) {
      show(err.message, 'error');
      setVal(producto.stock);
    }
  };

  const color = producto.stock === 0
    ? 'text-red-600'
    : producto.stock <= 3 ? 'text-accent-orange' : 'text-slate-700';

  if (!editando) {
    return (
      <button
        onClick={() => setEditando(true)}
        className={`font-bold tabular-nums hover:underline ${color} ${small ? 'text-sm' : ''}`}
        title="Click para cambiar stock"
      >
        {producto.stock}
      </button>
    );
  }
  return (
    <input
      autoFocus
      type="number" min="0" step="1"
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onBlur={guardar}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className="w-20 rounded border border-brand-500 px-2 py-1 text-right text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
    />
  );
}
