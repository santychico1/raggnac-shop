import { ShoppingCart, ImageOff, AlertTriangle } from 'lucide-react';
import { formatPrice } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useToast } from './Toast';

export default function ProductCard({ producto }) {
  const { agregar } = useCart();
  const { show } = useToast();
  const sinStock = (producto.stock ?? 0) <= 0;
  const stockBajo = !sinStock && (producto.stock ?? 0) <= 3;

  const handleAdd = () => {
    if (sinStock) return;
    agregar(producto, 1);
    show(`${producto.nombre} agregado al carrito`, 'success');
  };

  return (
    <article className="flex flex-col bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden hover:shadow-lg transition">
      {/* Imagen */}
      <div className="aspect-[4/3] w-full bg-slate-100 flex items-center justify-center overflow-hidden">
        {producto.imageUrl ? (
          <img
            src={producto.imageUrl}
            alt={producto.nombre}
            loading="lazy"
            className="w-full h-full object-cover"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        ) : (
          <ImageOff size={40} className="text-slate-300" />
        )}
      </div>

      {/* Cuerpo */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        <h3 className="font-semibold text-slate-900 line-clamp-2 min-h-[2.5rem]">
          {producto.nombre}
        </h3>
        {producto.descripcion && (
          <p className="text-xs text-slate-500 line-clamp-2">{producto.descripcion}</p>
        )}

        <div className="flex items-center justify-between mt-1">
          <span className="text-xl font-extrabold text-brand-700">
            {formatPrice(producto.precio)}
          </span>
          {sinStock ? (
            <span className="badge bg-red-100 text-red-700">Sin stock</span>
          ) : stockBajo ? (
            <span className="badge bg-orange-100 text-accent-orange">
              <AlertTriangle size={12} /> Quedan {producto.stock}
            </span>
          ) : (
            <span className="badge bg-emerald-50 text-emerald-700">
              {producto.stock} disponibles
            </span>
          )}
        </div>

        <button
          onClick={handleAdd}
          disabled={sinStock}
          className="btn-accent mt-2 w-full"
        >
          <ShoppingCart size={18} />
          {sinStock ? 'Sin stock' : 'Añadir al carrito'}
        </button>
      </div>
    </article>
  );
}
