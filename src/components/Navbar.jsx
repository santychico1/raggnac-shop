import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, Menu, X, Wrench } from 'lucide-react';
import { useCart } from '../context/CartContext';

const BRAND = import.meta.env.VITE_BRAND_NAME || 'Raggnac';
const TAGLINE = import.meta.env.VITE_BRAND_TAGLINE || '';

export default function Navbar({ categorias = [], onBuscar, busqueda }) {
  const { cantidadTotal, abrirCarrito } = useCart();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-brand-700 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-white text-brand-700 flex items-center justify-center">
              <Wrench size={22} strokeWidth={2.5} />
            </div>
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="text-lg font-extrabold tracking-tight">{BRAND}</span>
              {TAGLINE && (
                <span className="text-[10px] uppercase tracking-widest text-brand-100 font-semibold">
                  {TAGLINE}
                </span>
              )}
            </div>
          </Link>

          {/* Búsqueda — desktop */}
          <div className="hidden lg:flex flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => onBuscar(e.target.value)}
                placeholder="Buscar repuestos, componentes, obleas…"
                className="w-full pl-10 pr-3 py-2 rounded-lg text-slate-900 text-sm
                           focus:outline-none focus:ring-2 focus:ring-accent-orange"
              />
            </div>
          </div>

          {/* Acciones */}
          <div className="flex items-center gap-2">
            <button
              onClick={abrirCarrito}
              className="relative flex items-center gap-2 rounded-lg bg-brand-600/60 hover:bg-brand-600 px-3 py-2 transition"
              aria-label="Abrir carrito"
            >
              <ShoppingCart size={20} />
              <span className="hidden sm:inline text-sm font-semibold">Carrito</span>
              {cantidadTotal > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1
                                  bg-accent-orange text-white text-[11px] font-bold rounded-full
                                  flex items-center justify-center">
                  {cantidadTotal}
                </span>
              )}
            </button>

            <button
              onClick={() => setMenuAbierto((v) => !v)}
              className="lg:hidden p-2 rounded-lg hover:bg-brand-600 transition"
              aria-label="Menú"
              aria-expanded={menuAbierto}
            >
              {menuAbierto ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Categorías — desktop */}
        <nav className="hidden lg:flex items-center gap-1 pb-3 -mt-1 overflow-x-auto">
          <CategoriaLink to="/">Todos</CategoriaLink>
          {categorias.map((c) => (
            <CategoriaLink key={c.id} to={`/?cat=${c.id}`}>{c.nombre}</CategoriaLink>
          ))}
        </nav>

        {/* Búsqueda + categorías — mobile */}
        {menuAbierto && (
          <div className="lg:hidden pb-4 space-y-3">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => onBuscar(e.target.value)}
                placeholder="Buscar productos…"
                className="w-full pl-10 pr-3 py-2.5 rounded-lg text-slate-900 text-base
                           focus:outline-none focus:ring-2 focus:ring-accent-orange"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <CategoriaLink to="/" onClick={() => setMenuAbierto(false)}>Todos</CategoriaLink>
              {categorias.map((c) => (
                <CategoriaLink
                  key={c.id}
                  to={`/?cat=${c.id}`}
                  onClick={() => setMenuAbierto(false)}
                >
                  {c.nombre}
                </CategoriaLink>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function CategoriaLink({ to, children, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      end={to === '/'}
      className={({ isActive }) =>
        `px-3 py-1.5 rounded-md text-sm font-semibold whitespace-nowrap transition
         ${isActive ? 'bg-white text-brand-700' : 'text-brand-50 hover:bg-brand-600'}`
      }
    >
      {children}
    </NavLink>
  );
}
