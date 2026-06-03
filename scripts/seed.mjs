/**
 * Seed inicial: crea categorías y productos de ejemplo en Firestore.
 *
 * Requiere autenticarse como ADMIN porque las reglas Firestore así lo exigen.
 * Lee el email de VITE_ADMIN_EMAIL (.env) y pide la contraseña por consola.
 *
 * USO:
 *   node scripts/seed.mjs                          # te pide el password
 *   SEED_PASSWORD=xxx node scripts/seed.mjs        # one-liner (no queda en disco)
 *
 * (Requiere Node 20+. Usa el SDK web — para producción/CI conviene migrar a firebase-admin.)
 */

import 'dotenv/config';
import readline from 'node:readline';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import {
  getFirestore, collection, addDoc, serverTimestamp, getDocs, query, where,
} from 'firebase/firestore';

const config = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const ADMIN_EMAIL = process.env.VITE_ADMIN_EMAIL;
if (!ADMIN_EMAIL) {
  console.error('❌ Falta VITE_ADMIN_EMAIL en .env');
  process.exit(1);
}

const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app);

const CATEGORIAS = [
  { nombre: 'Repuestos GNC',  slug: 'repuestos-gnc',  orden: 1, icono: '🔧' },
  { nombre: 'Componentes',    slug: 'componentes',    orden: 2, icono: '⚙️' },
  { nombre: 'Obleas',         slug: 'obleas',         orden: 3, icono: '🏷️' },
  { nombre: 'Reguladores',    slug: 'reguladores',    orden: 4, icono: '🧰' },
  { nombre: 'Cilindros',      slug: 'cilindros',      orden: 5, icono: '🛢️' },
];

const PRODUCTOS = [
  { nombre: 'Kit conversión 5ta generación',     descripcion: 'Equipo completo para conversión vehicular GNC.', precio: 850000, stock: 8,  cat: 'repuestos-gnc', img: '' },
  { nombre: 'Filtro de gas universal',           descripcion: 'Filtro decantador para línea GNC.',              precio: 18000,  stock: 25, cat: 'componentes',   img: '' },
  { nombre: 'Oblea reglamentaria ENARGAS',       descripcion: 'Oblea oficial homologada.',                     precio: 35000,  stock: 50, cat: 'obleas',        img: '' },
  { nombre: 'Regulador presión LandiRenzo',      descripcion: 'Regulador electrónico de alta precisión.',      precio: 220000, stock: 3,  cat: 'reguladores',   img: '' },
  { nombre: 'Cilindro tipo II - 60L',            descripcion: 'Cilindro homologado con certificado.',          precio: 380000, stock: 4,  cat: 'cilindros',     img: '' },
  { nombre: 'Manguera AP 1mt',                   descripcion: 'Manguera de alta presión, certificada.',         precio: 9500,   stock: 40, cat: 'componentes',   img: '' },
];

async function pedirPassword() {
  if (process.env.SEED_PASSWORD) return process.env.SEED_PASSWORD;

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    process.stdout.write(`🔐 Contraseña de ${ADMIN_EMAIL}: `);
    // Ocultamos lo tipeado.
    const stdin = process.openStdin();
    process.stdin.on('data', () => {});
    const onData = (char) => {
      char = char.toString();
      if (char === '\n' || char === '\r' || char === '') {
        process.stdin.removeListener('data', onData);
      } else {
        // borra el caracter que mostró el terminal
        process.stdout.write('\b \b');
      }
    };
    process.stdin.on('data', onData);
    rl.question('', (pwd) => {
      rl.close();
      process.stdout.write('\n');
      resolve(pwd);
    });
  });
}

async function existe(col, campo, valor) {
  const snap = await getDocs(query(collection(db, col), where(campo, '==', valor)));
  return !snap.empty;
}

async function main() {
  const password = await pedirPassword();

  console.log('🔑 Iniciando sesión como admin…');
  try {
    await signInWithEmailAndPassword(auth, ADMIN_EMAIL, password);
    console.log(`  ✔ Logueado como ${ADMIN_EMAIL}`);
  } catch (err) {
    console.error('❌ No se pudo iniciar sesión:', err.code || err.message);
    console.error('   Verificá que el usuario exista en Firebase Auth y que la contraseña sea correcta.');
    process.exit(1);
  }

  console.log('📂 Sembrando categorías…');
  const catIds = {};
  for (const c of CATEGORIAS) {
    if (await existe('categorias', 'slug', c.slug)) {
      console.log(`  ↪ ${c.nombre} ya existe`);
      const snap = await getDocs(query(collection(db, 'categorias'), where('slug', '==', c.slug)));
      catIds[c.slug] = snap.docs[0].id;
      continue;
    }
    const ref = await addDoc(collection(db, 'categorias'), c);
    catIds[c.slug] = ref.id;
    console.log(`  ✔ ${c.nombre}`);
  }

  console.log('📦 Sembrando productos…');
  for (const p of PRODUCTOS) {
    if (await existe('productos', 'nombre', p.nombre)) {
      console.log(`  ↪ ${p.nombre} ya existe`);
      continue;
    }
    await addDoc(collection(db, 'productos'), {
      nombre: p.nombre,
      descripcion: p.descripcion,
      precio: p.precio,
      stock: p.stock,
      categoriaId: catIds[p.cat],
      imageUrl: p.img,
      activo: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log(`  ✔ ${p.nombre}`);
  }

  console.log('✅ Seed completado.');
  process.exit(0);
}

main().catch((e) => {
  console.error('❌ Seed falló:', e);
  process.exit(1);
});
