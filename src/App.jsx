// ============================================================================
// App.jsx — Ruteo principal.
//
// Rutas públicas:
//   /          → Catálogo (Home)
//   /checkout  → Confirmación de pedido
//   /login     → Acceso al panel
//
// Rutas privadas (admin):
//   /admin     → Dashboard (CRUD productos, pedidos, resumen)
//
// El estado del carrito vive en CartContext (envuelto en main.jsx).
// Real-time: los productos del catálogo usan onSnapshot, así que cuando admin
// cambia un precio o stock en /admin, el cliente público lo ve al instante.
// ============================================================================

import { Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import CartSidebar from './components/CartSidebar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        {/* Pública */}
        <Route path="/" element={<Home />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />

        {/* Privada (admin) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Home />} />
      </Routes>

      {/* El sidebar del carrito vive a nivel app para abrir desde cualquier ruta. */}
      <CartSidebar />
    </ToastProvider>
  );
}
