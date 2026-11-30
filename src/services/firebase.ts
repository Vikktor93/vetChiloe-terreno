import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { initializeAuth, signInAnonymously, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// Expo solo inyecta las variables EXPO_PUBLIC_* cuando se leen con process.env.NOMBRE literal.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

type Servicios = { app: FirebaseApp; auth: Auth; db: Firestore };

let servicios: Servicios | null = null;
let sesion: Promise<Servicios> | null = null;

function iniciarFirebase(): Servicios {
  if (servicios) return servicios;

  if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.appId) {
    throw new Error('Configura las variables EXPO_PUBLIC_FIREBASE_* en el archivo .env.');
  }

  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  servicios = { app, auth: initializeAuth(app), db: getFirestore(app) };
  return servicios;
}

/**
 * Inicia sesión anónima una sola vez. Las reglas de Firestore exigen un usuario
 * autenticado, así la base nunca queda abierta con `allow read, write: if true`.
 */
export function conectarFirebase(): Promise<Servicios> {
  if (!sesion) {
    sesion = (async () => {
      const firebase = iniciarFirebase();
      if (!firebase.auth.currentUser) {
        await signInAnonymously(firebase.auth);
      }
      return firebase;
    })().catch((causa) => {
      sesion = null;
      throw causa;
    });
  }
  return sesion;
}
