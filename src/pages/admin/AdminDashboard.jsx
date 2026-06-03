// Layout del panel: navegación lateral + vista activa.
// Vistas: resumen, productos, pedidos.

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Package, ClipboardList, Gauge, ExternalLink, Wrench } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { logout } from '../../services/auth';
import {
  suscribirProductosAdmin,
  suscribirPedidos,
} from '../../services/db';
import { formatPrice, formatDate } from '../../utils/format';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';

const TABS = [
  { id: 'resumen',   label: 'Resumen',   icon: Gauge },
  { id: 'productos', label: 'Productos', icon: Package },
  { id: 'pedidos',   label: 'Pedidos',   icon: ClipboardList },
];

const BRAND = import.meta.env.VITE_BRAND_NAME || 'Raggnac';

export default function AdminDashboard() {
  const [tab, setTab] = useState('resumen');
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-brand-900 text-white lg:min-h-screen flex lg:flex-col">
        <div className="hidden lg:flex items-center gap-2 p-5 border-b border-brand-700">
          <div className="w-9 h-9 rounded-lg bg-white text-brand-700 flex items-center justify-center">
            <Wrench size={20} />
          </div>
          <div>
            <p className="font-extrabold">{BRAND}</p>
            <p className="text-[11px] text-brand-100">Panel de control</p>
          </div>
        </div>

        <nav className="flex lg:flex-col flex-1 overflow-x-auto lg:overflow-visible">
          {TABS.map((t) => {
            const Icon = t.icon;
            const activo = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition
                  ${activo ? 'bg-brand-700 text-white' : 'text-brand-100 hover:bg-brand-700/60'}`}
              >
                <Icon size={18} /> {t.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-brand-700 space-y-2">
          <Link to="/" className="flex items-center gap-2 text-sm text-brand-100 hover:text-white">
            <ExternalLink size={14} /> Ver tienda pública
          </Link>
          <p className="text-[11px] text-brand-100 truncate">{user?.email}</p>
          <button onClick={logout} className="flex items-center gap-2 text-sm text-brand-100 hover:text-white">
            <LogOut size={14} /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Contenido */}
      <main className="flex-1 p-4 sm:p-8 max-w-full overflow-x-hidden">
        <header className="mb-6 flex items-center justify-between flex-wrap gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {TABS.find((t) => t.id === tab)?.label}
          </h1>
          <div className="lg:hidden flex items-center gap-2">
            <Link to="/" className="btn-ghost text-xs"><ExternalLink size={14} /> Tienda</Link>
            <button onClick={logout} className="btn-ghost text-xs"><LogOut size={14} /> Salir</button>
          </div>
        </header>

        {tab === 'resumen'   && <Resumen onIrA={setTab} />}
        {tab === 'productos' && <AdminProducts />}
        {tab === 'pedidos'   && <AdminOrders />}
      </main>
    </div>
  );
}

// ---------- Sub-vista: Resumen ----------
function Resumen({ onIrA }) {
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);

  useEffect(() => suscribirProductosAdmin(setProductos), []);
  useEffect(() => suscribirPedidos((p) => setPedidos(p), { limite: 10 }), []);

  const activos = productos.filter((p) => p.activo).length;
  const sinStock = productos.filter((p) => (p.stock ?? 0) === 0).length;
  const stockBajo = productos.filter((p) => (p.stock ?? 0) > 0 && (p.stock ?? 0) <= 3).length;
  const pendientes = pedidos.filter((p) => p.estado === 'pendiente').length;

  const ventasUltimas = useMemo(
    () => pedidos.filter((p) => p.estado !== 'cancelado').slice(0, 5),
    [pedidos],
  );
  const totalVendido = useMemo(
    () => pedidos
      .filter((p) => p.estado !== 'cancelado')
      .reduce((acc, p) => acc + (p.total || 0), 0),
    [pedidos],
  );

  return (
    <div className="space-y-6">
      {/* Tarjetas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Tarjeta label="Productos activos" valor={activos} color="bg-brand-600" onClick={() => onIrA('productos')} />
        <Tarjeta label="Stock bajo (≤3)" valor={stockBajo} color="bg-accent-orange" onClick={() => onIrA('productos')} />
        <Tarjeta label="Sin stock" valor={sinStock} color="bg-red-600" onClick={() => onIrA('productos')} />
        <Tarjeta label="Pedidos pendientes" valor={pendientes} color="bg-accent-green" onClick={() => onIrA('pedidos')} />
      </div>

      {/* Últimas ventas */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <header className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Últimas ventas</h2>
          <span className="text-xs text-slate-500">Total cobrado mostrado: {formatPrice(totalVendido)}</span>
        </header>
        {ventasUltimas.length === 0 ? (
          <p className="text-center text-sm text-slate-500 py-6">Sin ventas todavía.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {ventasUltimas.map((p) => (
              <li key={p.id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    {p.cliente?.nombre || 'Cliente'}
                  </p>
                  <p className="text-xs text-slate-500">{formatDate(p.createdAt)}</p>
                </div>
                <span className="font-bold text-brand-700 whitespace-nowrap">
                  {formatPrice(p.total)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Tarjeta({ label, valor, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`${color} text-white rounded-xl p-4 text-left shadow-card hover:opacity-95 transition`}
    >
      <p className="text-xs uppercase tracking-wider font-semibold opacity-90">{label}</p>
      <p className="text-3xl font-extrabold mt-1">{valor}</p>
    </button>
  );
}
