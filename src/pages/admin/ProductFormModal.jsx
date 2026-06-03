// Modal "Agregar/Editar Producto". Validación + alertas.

import { useEffect, useState } from 'react';
import { X, Save } from 'lucide-react';
import { crearProducto, actualizarProducto } from '../../services/db';
import { useToast } from '../../components/Toast';

const VACIO = {
  nombre: '', descripcion: '', precio: '', stock: '',
  categoriaId: '', imageUrl: '', activo: true,
};

export default function ProductFormModal({ producto, categorias, onClose }) {
  const editando = Boolean(producto?.id);
  const [form, setForm] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState({});
  const { show } = useToast();

  useEffect(() => {
    if (producto) {
      setForm({
        nombre: producto.nombre || '',
        descripcion: producto.descripcion || '',
        precio: producto.precio ?? '',
        stock: producto.stock ?? '',
        categoriaId: producto.categoriaId || '',
        imageUrl: producto.imageUrl || '',
        activo: producto.activo !== false,
      });
    } else {
      setForm(VACIO);
    }
    setErrores({});
  }, [producto]);

  const change = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
  };

  const validar = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'Requerido';
    if (form.precio === '' || Number(form.precio) < 0) e.precio = 'Precio inválido';
    if (form.stock === '' || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) {
      e.stock = 'Stock inválido (entero ≥ 0)';
    }
    if (!form.categoriaId) e.categoriaId = 'Elegí una categoría';
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const guardar = async (ev) => {
    ev.preventDefault();
    if (!validar()) return;
    setGuardando(true);
    try {
      const payload = {
        ...form,
        precio: Number(form.precio),
        stock: Number(form.stock),
      };
      if (editando) {
        await actualizarProducto(producto.id, payload);
        show('Producto actualizado con éxito', 'success');
      } else {
        await crearProducto(payload);
        show('Producto creado con éxito', 'success');
      }
      onClose();
    } catch (err) {
      console.error(err);
      show(err.message || 'Error al guardar', 'error');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={guardar}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <header className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white">
          <h2 className="text-lg font-bold text-slate-900">
            {editando ? 'Editar producto' : 'Agregar producto'}
          </h2>
          <button type="button" onClick={onClose} className="p-1 hover:bg-slate-100 rounded" aria-label="Cerrar">
            <X size={22} />
          </button>
        </header>

        <div className="p-6 space-y-4">
          <Campo label="Nombre *" error={errores.nombre}>
            <input className="input" value={form.nombre} onChange={change('nombre')} required />
          </Campo>

          <Campo label="Descripción">
            <textarea className="input" rows={2} value={form.descripcion} onChange={change('descripcion')} />
          </Campo>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Campo label="Precio (ARS) *" error={errores.precio}>
              <input
                className="input" type="number" min="0" step="1"
                value={form.precio} onChange={change('precio')} required
              />
            </Campo>
            <Campo label="Stock *" error={errores.stock}>
              <input
                className="input" type="number" min="0" step="1"
                value={form.stock} onChange={change('stock')} required
              />
            </Campo>
          </div>

          <Campo label="Categoría *" error={errores.categoriaId}>
            <select className="input" value={form.categoriaId} onChange={change('categoriaId')} required>
              <option value="">Elegir categoría…</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </Campo>

          <Campo label="URL de la imagen">
            <input
              className="input" type="url"
              placeholder="https://..."
              value={form.imageUrl} onChange={change('imageUrl')}
            />
            {form.imageUrl && (
              <img src={form.imageUrl} alt="" className="mt-2 h-24 w-24 object-cover rounded border" />
            )}
          </Campo>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.activo}
              onChange={change('activo')}
              className="w-4 h-4 accent-brand-600"
            />
            Producto activo (visible en la tienda)
          </label>
        </div>

        <footer className="flex justify-end gap-2 px-6 py-4 border-t sticky bottom-0 bg-white">
          <button type="button" onClick={onClose} className="btn-ghost">Cancelar</button>
          <button type="submit" disabled={guardando} className="btn-primary">
            <Save size={16} /> {guardando ? 'Guardando…' : 'Guardar'}
          </button>
        </footer>
      </form>
    </div>
  );
}

function Campo({ label, error, children }) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-600 block">{label}</label>
      <div className="mt-1">{children}</div>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
