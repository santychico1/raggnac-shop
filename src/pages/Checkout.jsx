// Checkout: formulario de cliente + creación de pedido + redirección a WhatsApp.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../components/Toast';
import { crearPedido } from '../services/db';
import { formatPrice } from '../utils/format';
import { urlWhatsappPedido } from '../utils/whatsapp';

export default function Checkout() {
  const { items, total, vaciar } = useCart();
  const { show } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: '', telefono: '', email: '', vehiculo: '', patente: '', notas: '',
  });
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState(null); // { id, total, urlWa }

  const change = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim() || !form.telefono.trim()) {
      show('Completá nombre y teléfono', 'error');
      return;
    }
    if (items.length === 0) {
      show('El carrito está vacío', 'error');
      return;
    }
    setEnviando(true);
    try {
      const res = await crearPedido({
        cliente: {
          nombre: form.nombre, telefono: form.telefono, email: form.email,
          vehiculo: form.vehiculo, patente: form.patente,
        },
        items: items.map((i) => ({ productoId: i.id, cantidad: i.cantidad })),
        notas: form.notas,
        metodoContacto: 'whatsapp',
      });
      const urlWa = urlWhatsappPedido({
        cliente: form, items: res.items, total: res.total, pedidoId: res.id, notas: form.notas,
      });
      vaciar();
      setHecho({ id: res.id, total: res.total, urlWa });
    } catch (err) {
      console.error(err);
      show(err.message || 'Error al crear el pedido', 'error');
    } finally {
      setEnviando(false);
    }
  };

  // Estado: pedido confirmado
  if (hecho) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-card p-8 text-center">
          <CheckCircle2 size={56} className="mx-auto text-emerald-500 mb-3" />
          <h1 className="text-2xl font-extrabold text-slate-900 mb-1">¡Pedido recibido!</h1>
          <p className="text-slate-600 text-sm mb-6">
            Tu número de pedido: <strong className="text-brand-700">#{hecho.id.slice(0, 6).toUpperCase()}</strong>
            <br />
            Total: <strong>{formatPrice(hecho.total)}</strong>
          </p>
          <p className="text-sm text-slate-500 mb-6">
            Para confirmar entrega/retiro coordiná con el taller por WhatsApp.
          </p>
          <a href={hecho.urlWa} target="_blank" rel="noopener" className="btn-accent w-full py-3 text-base">
            <MessageCircle size={20} /> Enviar resumen por WhatsApp
          </a>
          <Link to="/" className="btn-ghost w-full mt-2">Volver a la tienda</Link>
        </div>
      </main>
    );
  }

  // Estado: carrito vacío
  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-card p-8 text-center">
          <ShoppingBag size={48} className="mx-auto text-slate-300 mb-3" />
          <h1 className="text-xl font-bold text-slate-900 mb-2">Tu carrito está vacío</h1>
          <Link to="/" className="btn-primary mt-4">Ver productos</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <Link to="/" className="inline-flex items-center gap-1 text-brand-700 font-semibold mb-4 hover:underline">
          <ArrowLeft size={16} /> Seguir comprando
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulario */}
          <form onSubmit={enviar} className="lg:col-span-2 bg-white rounded-2xl shadow-card p-5 sm:p-7 space-y-4">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Datos para el pedido</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-600">Nombre completo *</label>
                <input className="input mt-1" autoComplete="name" value={form.nombre} onChange={change('nombre')} required />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Teléfono *</label>
                <input className="input mt-1" type="tel" inputMode="tel" autoComplete="tel" value={form.telefono} onChange={change('telefono')} required />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">Email (opcional)</label>
              <input className="input mt-1" type="email" inputMode="email" autoComplete="email" value={form.email} onChange={change('email')} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-600">Vehículo (marca/modelo)</label>
                <input className="input mt-1" placeholder="Ej: Fiat Cronos 2022" value={form.vehiculo} onChange={change('vehiculo')} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Patente</label>
                <input className="input mt-1 uppercase" placeholder="AA123BB" value={form.patente} onChange={change('patente')} />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">Notas / consulta adicional</label>
              <textarea className="input mt-1" rows={3} value={form.notas} onChange={change('notas')} />
            </div>

            <button type="submit" disabled={enviando} className="btn-accent w-full py-3 text-base">
              <MessageCircle size={20} />
              {enviando ? 'Procesando…' : `Confirmar pedido · ${formatPrice(total)}`}
            </button>
            <p className="text-[11px] text-slate-500 text-center">
              Al confirmar, descontamos el stock y abrimos WhatsApp con el resumen para que el taller te contacte.
            </p>
          </form>

          {/* Resumen */}
          <aside className="bg-white rounded-2xl shadow-card p-5 h-fit lg:sticky lg:top-24">
            <h2 className="font-bold text-slate-900 mb-3">Resumen ({items.length})</h2>
            <ul className="space-y-2 text-sm mb-4 max-h-72 overflow-y-auto">
              {items.map((it) => (
                <li key={it.id} className="flex justify-between gap-2">
                  <span className="truncate">{it.cantidad} × {it.nombre}</span>
                  <span className="font-semibold whitespace-nowrap">{formatPrice(it.precio * it.cantidad)}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t pt-3">
              <span className="text-slate-600">Total</span>
              <span className="text-xl font-extrabold text-brand-700">{formatPrice(total)}</span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
