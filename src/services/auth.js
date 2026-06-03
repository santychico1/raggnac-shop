// ============================================================================
// Servicio de autenticación. Solo el ADMIN_EMAIL puede entrar al panel.
// ============================================================================

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth, ADMIN_EMAIL } from '../firebaseConfig';

export async function login(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function logout() {
  return signOut(auth);
}

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

export function esAdmin(user) {
  if (!user) return false;
  if (!ADMIN_EMAIL) return false;
  return (user.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();
}
