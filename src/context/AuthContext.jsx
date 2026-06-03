// ============================================================================
// AuthContext: estado global de usuario logueado + flag de admin.
// ============================================================================

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthChange, esAdmin } from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const unsub = onAuthChange((u) => {
      setUser(u || null);
      setCargando(false);
    });
    return unsub;
  }, []);

  return (
    <AuthContext.Provider value={{ user, cargando, esAdmin: esAdmin(user) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
