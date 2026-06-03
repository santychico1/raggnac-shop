// Wrapper de rutas privadas. Si no hay user → /login.
// Si hay user pero no es admin → mensaje de no autorizado.

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, cargando, esAdmin } = useAuth();
  const location = useLocation();

  if (cargando) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-slate-500">
        Cargando…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!esAdmin) {
    return (
      <div className="max-w-md mx-auto mt-16 p-6 bg-white rounded-xl border border-red-200 text-center">
        <h2 className="text-xl font-bold text-red-700 mb-2">Acceso restringido</h2>
        <p className="text-slate-600 text-sm">
          Tu cuenta no tiene permiso para entrar al panel del taller.
        </p>
      </div>
    );
  }

  return children;
}
