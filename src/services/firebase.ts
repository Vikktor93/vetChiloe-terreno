import { initializeApp } from "firebase/app";
import { initializeAuth, signInAnonymously } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// los datos vienen del .env.local, que no se sube a github
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
const auth = initializeAuth(app);

// sesion anonima: asi las reglas pueden exigir usuario y la base no queda abierta
let sesion: Promise<unknown> | null = null;

export function asegurarSesion() {
  if (auth.currentUser) return Promise.resolve();
  if (!sesion) {
    sesion = signInAnonymously(auth).catch((e) => {
      sesion = null; // para poder reintentar despues
      throw e;
    });
  }
  return sesion;
}
