import { PackageSearch } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductList({ productos, cargando }) {
  if (cargando) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 overflow-hidden animate-pulse">
            <div className="aspect-[4/3] bg-slate-100" />
            <div className="p-4 space-y-2">
              <div className="h-4 bg-slate-100 rounded w-3/4" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
              <div className="h-8 bg-slate-100 rounded mt-3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!productos.length) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 text-slate-500">
        <PackageSearch size={48} className="mb-3 text-slate-300" />
        <p className="text-lg font-semibold">No encontramos productos</p>
        <p className="text-sm">Probá con otra búsqueda o categoría.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
      {productos.map((p) => (
        <ProductCard key={p.id} producto={p} />
      ))}
    </div>
  );
}
