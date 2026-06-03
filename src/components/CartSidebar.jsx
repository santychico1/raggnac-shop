import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, ImageOff } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

export default function CartSidebar() {
  const { items, carritoAbierto, cerrarCarrito, cambiarCantidad, quitar, vaciar, total } = useCart();
  const navigate = useNavigate();

  const irCheckout = () => {
    cerrarCarrito();
    navigate('/checkout');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-slate-900/60 z-50 transition-opacity ${
          carritoAbierto ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={cerrarCarrito}
        aria-hidden={!carritoAbierto}
      />

      {/* Panel lateral */}
      <aside
        className={`fixed top-0 right-0 h-full w-full sm:max-w-md bg-white z-50
                    shadow-2xl flex flex-col transition-transform
                    ${carritoAbierto ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-label="Carrito"
      >
        {/* Header */}
        <header className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-brand-700 text-white">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <ShoppingBag size={20} /> Tu carrito
          </h2>
          <button onClick={cerrarCarrito} className="p-1 hover:bg-brand-600 rounded" aria-label="Cerrar">
            <X size={22} />
          </button>
        </header>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center text-slate-500 py-10">
              <ShoppingBag size={40} className="mx-auto mb-3 text-slate-300" />
              <p className="font-semibold">Tu carrito está vacío</p>
              <p className="text-sm">Agregá productos desde el catálogo.</p>
            </div>
          ) : (
            items.map((it) => (
              <div key={it.id} className="flex gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-16 h-16 bg-white rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {it.imageUrl ? (
                    <img src={it.imageUrl} alt={it.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <ImageOff size={20} className="text-slate-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-slate-900 truncate">{it.nombre}</p>
                  <p className="text-xs text-slate-500">{formatPrice(it.precio)} c/u</p>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center bg-white border border-slate-200 rounded-md">
                      <button
                        onClick={() => cambiarCantidad(it.id, it.cantidad - 1)}
                        className="p-1.5 hover:bg-slate-100"
                        aria-label="Restar"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-3 text-sm font-semibold tabular-nums">{it.cantidad}</span>
                      <button
                        onClick={() => cambiarCantidad(it.id, it.cantidad + 1)}
                        disabled={it.cantidad >= (it.stock ?? Infinity)}
                        className="p-1.5 hover:bg-slate-100 disabled:opacity-40"
                        aria-label="Sumar"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="font-bold text-brand-700 text-sm">
                      {formatPrice(it.precio * it.cantidad)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => quitar(it.id)}
                  className="text-slate-400 hover:text-red-600 self-start"
                  aria-label="Eliminar"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <footer className="border-t border-slate-200 p-4 space-y-3 bg-white">
            <div className="flex justify-between text-base">
              <span className="text-slate-600">Total</span>
              <span className="text-2xl font-extrabold text-brand-700">{formatPrice(total)}</span>
            </div>
            <button onClick={irCheckout} className="btn-accent w-full text-base py-3">
              Iniciar compra <ArrowRight size={18} />
            </button>
            <button onClick={vaciar} className="btn-ghost w-full text-xs">
              Vaciar carrito
            </button>
          </footer>
        )}
      </aside>
    </>
  );
}
