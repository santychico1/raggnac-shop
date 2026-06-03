// ============================================================================
// Firebase: inicialización única para toda la app.
// Las credenciales viven en .env (NUNCA commitear). Ver .env.example.
// ============================================================================

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Validación temprana: si falta config, fallar con mensaje claro en consola.
const missing = Object.entries(firebaseConfig)
  .filter(([, v]) => !v)
  .map(([k]) => k);
if (missing.length) {
  console.error(
    `[firebaseConfig] Faltan variables de entorno: ${missing.join(', ')}.\n` +
    `Copiá .env.example a .env y completá los valores desde la consola Firebase.`
  );
}

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Email del administrador único (puede acceder a /admin).
// Para multi-admin migrar a custom claims o a una colección /admins.
export const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || '';
