import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';

// Camino B (Backend as a Service): la app habla directo con Cloud Firestore.
// Los valores vienen del .env (que NO se sube a GitHub). La seguridad no
// depende de esconderlos: la ponen las reglas de firestore.rules.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

/** true cuando el .env tiene la configuración mínima de Firebase. */
export const firebaseConfigurado = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

// getApps() evita inicializar dos veces cuando la app se recarga en desarrollo.
const app = firebaseConfigurado
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

/** Base Firestore, o null si falta configurar el .env. */
export const db: Firestore | null = app ? getFirestore(app) : null;
