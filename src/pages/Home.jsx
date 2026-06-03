// Catálogo público + buscador + filtro por categoría.
// Real-time: usamos suscribirProductos para que precios/stock se actualicen
// en vivo cuando admin los cambia desde el panel.

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ProductList from '../components/ProductList';
import Footer from '../components/Footer';
import { suscribirCategorias, suscribirProductos } from '../services/db';
import { useCart } from '../context/CartContext';

export default function Home() {
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [searchParams] = useSearchParams();
  const categoriaId = searchParams.get('cat') || '';

  const { sincronizarStock } = useCart();

  // Categorías en vivo
  useEffect(() => suscribirCategorias(setCategorias), []);

  // Productos en vivo (cambia al cambiar filtro de categoría)
  useEffect(() => {
    setCargandoProductos(true);
    const unsub = suscribirProductos((items) => {
      setProductos(items);
      sincronizarStock(items); // mantener carrito coherente con stock vigente
      setCargandoProductos(false);
    }, { categoriaId: categoriaId || undefined });
    return unsub;
  }, [categoriaId, sincronizarStock]);

  // Filtrado por texto (lado cliente)
  const productosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return productos;
    return productos.filter(
      (p) =>
        p.nombre?.toLowerCase().includes(q) ||
        p.descripcion?.toLowerCase().includes(q),
    );
  }, [productos, busqueda]);

  const categoriaActiva = categorias.find((c) => c.id === categoriaId);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar
        categorias={categorias}
        busqueda={busqueda}
        onBuscar={setBusqueda}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10">
        {/* Hero compacto */}
        <section className="mb-6 sm:mb-10 bg-gradient-to-r from-brand-700 to-brand-500 text-white rounded-2xl px-6 py-8 sm:py-12 shadow-card">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Repuestos y servicios GNC con respaldo de taller oficial
          </h1>
          <p className="mt-2 sm:mt-3 text-brand-100 text-sm sm:text-base max-w-2xl">
            Componentes homologados, obleas, y todo lo que tu equipo necesita.
            Compra online y retirá en taller o coordinamos envío por WhatsApp.
          </p>
        </section>

        <div className="flex items-end justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            {categoriaActiva ? categoriaActiva.nombre : 'Catálogo'}
            <span className="text-slate-400 font-normal ml-2 text-sm">
              ({productosFiltrados.length})
            </span>
          </h2>
        </div>

        <ProductList productos={productosFiltrados} cargando={cargandoProductos} />
      </main>

      <Footer />
    </div>
  );
}
