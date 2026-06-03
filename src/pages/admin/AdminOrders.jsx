// Lista de pedidos recibidos con cambio de estado y eliminación.

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle, Trash2 } from 'lucide-react';
import { suscribirPedidos, actualizarEstadoPedido, eliminarPedido } from '../../services/db';
import { formatPrice, formatDate } from '../../utils/format';
import { useToast } from '../../components/Toast';

const ESTADOS = [
  { value: 'pendiente',  label: 'Pendiente',  color: 'bg-amber-100 text-amber-800' },
  { value: 'confirmado', label: 'Confirmado', color: 'bg-blue-100 text-blue-800' },
  { value: 'entregado',  label: 'Entregado',  color: 'bg-emerald-100 text-emerald-800' },
  { value: 'cancelado',  label: 'Cancelado',  color: 'bg-red-100 text-red-700' },
];

export default function AdminOrders() {
  const [pedidos, setPedidos] = useState([]);
  const [expandido, setExpandido] = useState(null);
  const { show } = useToast();

  useEffect(() => suscribirPedidos(setPedidos), []);

  const cambiarEstado = async (id, estado) => {
    try {
      await actualizarEstadoPedido(id, estado);
      show('Estado actualizado', 'success');
    } catch (err) {
      show(err.message, 'error');
    }
  };

  const borrar = async (id) => {
    if (!window.confirm('¿Eliminar este pedido?')) return;
    try {
      await eliminarPedido(id);
      show('Pedido eliminado', 'success');
    } catch (err) {
      show(err.message, 'error');
    }
  };

  if (pedidos.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500 bg-white rounded-xl border border-slate-200">
        <p className="font-semibold">Todavía no hay pedidos</p>
        <p className="text-sm mt-1">Cuando un cliente compre, aparecerá acá.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {pedidos.map((p) => {
        const abierto = expandido === p.id;
        const estado = ESTADOS.find((e) => e.value === p.estado) || ESTADOS[0];
        const waUrl = p.cliente?.telefono
          ? `https://wa.me/${p.cliente.telefono.replace(/\D/g, '')}`
          : null;

        return (
          <div key={p.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <button
              onClick={() => setExpandido(abierto ? null : p.id)}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 text-left"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900">
                    #{p.id.slice(0, 6).toUpperCase()}
                  </span>
                  <span className={`badge ${estado.color}`}>{estado.label}</span>
                  <span className="text-xs text-slate-500">{formatDate(p.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-700 truncate mt-0.5">
                  {p.cliente?.nombre} · {p.cliente?.telefono}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-brand-700">{formatPrice(p.total)}</span>
                {abierto ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </div>
            </button>

            {abierto && (
              <div className="border-t border-slate-100 px-4 py-4 space-y-3 bg-slate-50">
                {/* Cliente */}
                <div className="text-sm">
                  <p><span className="text-slate-500">Email:</span> {p.cliente?.email || '—'}</p>
                  <p><span className="text-slate-500">Vehículo:</span> {p.cliente?.vehiculo || '—'}</p>
                  <p><span className="text-slate-500">Patente:</span> {p.cliente?.patente || '—'}</p>
                  {p.notas && (
                    <p className="mt-1"><span className="text-slate-500">Notas:</span> {p.notas}</p>
                  )}
                </div>

                {/* Items */}
                <ul className="text-sm bg-white rounded-md border border-slate-200 divide-y">
                  {p.items?.map((it, i) => (
                    <li key={i} className="flex justify-between px-3 py-2">
                      <span>{it.cantidad} × {it.nombre}</span>
                      <span className="font-semibold">{formatPrice(it.subtotal)}</span>
                    </li>
                  ))}
                </ul>

                {/* Acciones */}
                <div className="flex flex-wrap gap-2 items-center">
                  <select
                    value={p.estado}
                    onChange={(e) => cambiarEstado(p.id, e.target.value)}
                    className="input py-1.5 text-sm w-auto"
                  >
                    {ESTADOS.map((e) => (
                      <option key={e.value} value={e.value}>{e.label}</option>
                    ))}
                  </select>
                  {waUrl && (
                    <a href={waUrl} target="_blank" rel="noopener" className="btn-accent py-1.5 px-3 text-xs">
                      <MessageCircle size={14} /> WhatsApp al cliente
                    </a>
                  )}
                  <button onClick={() => borrar(p.id)} className="btn-danger ml-auto">
                    <Trash2 size={12} /> Eliminar
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
