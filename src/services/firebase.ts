import {
  getApps,
  initializeApp,
  type FirebaseApp,
} from "firebase/app";
import {
  getAuth,
  initializeAuth,
  signInAnonymously,
  type Auth,
} from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const configuracion = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const SIN_CONFIGURAR =
  "Firebase no está configurado. Agrega las variables EXPO_PUBLIC_FIREBASE_* al archivo .env.";

export const firebaseConfigurado = Boolean(
  configuracion.apiKey && configuracion.projectId && configuracion.appId,
);

const app: FirebaseApp | null = firebaseConfigurado
  ? (getApps()[0] ?? initializeApp(configuracion))
  : null;

function crearAuth(instancia: FirebaseApp): Auth {
  try {
    return initializeAuth(instancia);
  } catch {
    return getAuth(instancia);
  }
}

const auth: Auth | null = app ? crearAuth(app) : null;
const db: Firestore | null = app ? getFirestore(app) : null;

let sesion: Promise<void> | null = null;

export function mensajeFirebase(causa: unknown): string {
  const codigo =
    typeof causa === "object" && causa !== null && "code" in causa
      ? String((causa as { code: unknown }).code)
      : "";

  if (codigo.endsWith("operation-not-allowed")) {
    return "Falta habilitar el acceso anónimo en Firebase Authentication.";
  }
  if (codigo.endsWith("permission-denied")) {
    return "Firebase rechazó la operación. Revisa las reglas de Firestore.";
  }
  if (
    codigo.endsWith("unavailable") ||
    codigo.endsWith("network-request-failed")
  ) {
    return "Sin conexión con Firebase. Revisa tu conexión a internet.";
  }
  if (causa instanceof Error && causa.message) {
    return causa.message;
  }
  return "No pudimos completar la operación. Inténtalo de nuevo.";
}

async function iniciarSesion(): Promise<void> {
  if (!auth) throw new Error(SIN_CONFIGURAR);
  if (auth.currentUser) return;
  await signInAnonymously(auth);
}

export function asegurarSesion(): Promise<void> {
  if (!sesion) {
    sesion = iniciarSesion().catch((causa: unknown) => {
      sesion = null;
      throw new Error(mensajeFirebase(causa));
    });
  }
  return sesion;
}

export function conexionFirestore(): Firestore {
  if (!db) throw new Error(SIN_CONFIGURAR);
  return db;
}
