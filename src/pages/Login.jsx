import { useState } from 'react';
import { useLocation, useNavigate, Link, Navigate } from 'react-router-dom';
import { Lock, LogIn, Wrench } from 'lucide-react';
import { login } from '../services/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, esAdmin } = useAuth();
  const { show } = useToast();

  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Si ya está logueado y es admin → al panel.
  if (user && esAdmin) {
    const dest = location.state?.from || '/admin';
    return <Navigate to={dest} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    try {
      await login(email.trim(), pass);
      show('Bienvenido', 'success');
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (err) {
      console.error(err);
      show('Email o contraseña incorrectos', 'error');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-white rounded-2xl shadow-card p-6 sm:p-8 space-y-4"
      >
        <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-brand-700 text-white mx-auto">
          <Wrench size={28} />
        </div>
        <div className="text-center">
          <h1 className="text-xl font-extrabold text-slate-900">Panel del taller</h1>
          <p className="text-sm text-slate-500">Ingresá con tu email autorizado</p>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-600">Email</label>
          <input
            className="input mt-1"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-600">Contraseña</label>
          <input
            className="input mt-1"
            type="password"
            autoComplete="current-password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={enviando} className="btn-primary w-full py-3">
          <LogIn size={18} />
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>

        <Link to="/" className="block text-center text-sm text-slate-500 hover:text-brand-700">
          ← Volver a la tienda
        </Link>

        <p className="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1">
          <Lock size={11} /> Solo el dueño/admin tiene acceso.
        </p>
      </form>
    </main>
  );
}
