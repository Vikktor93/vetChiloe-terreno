import { initializeApp } from 'firebase/app';
import {
  collection, doc, getFirestore, limit, onSnapshot, orderBy, query,
  runTransaction, serverTimestamp, Timestamp,
} from 'firebase/firestore';

export type Visita = {
  id: string;
  pacienteId: number;
  pacienteNombre: string;
  predio: string;
  motivo: string;
  observaciones: string;
  fecha: Date | null;
};

type NuevaVisita = Omit<Visita, 'id' | 'fecha'>;

const db = getFirestore(initializeApp({
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
}));
const visitas = collection(db, 'visitas');

// Transacción y no addDoc: sin señal addDoc nunca responde; la transacción falla y se puede avisar.
export function registrarVisita(visita: NuevaVisita) {
  return runTransaction(db, async (t) => {
    t.set(doc(visitas), { ...visita, fecha: serverTimestamp() });
  });
}

// Escucha en tiempo real; devuelve la función para dejar de escuchar.
export function escucharVisitas(
  alCambiar: (lista: Visita[]) => void,
  alFallar: () => void,
) {
  // shortcut: solo las 50 más recientes; paginar si hace falta el historial completo.
  return onSnapshot(
    query(visitas, orderBy('fecha', 'desc'), limit(50)),
    (snap) => alCambiar(snap.docs.map((d) => {
      const datos = d.data();
      return {
        ...(datos as NuevaVisita),
        id: d.id,
        fecha: (datos.fecha as Timestamp | null)?.toDate() ?? null,
      };
    })),
    alFallar,
  );
}
