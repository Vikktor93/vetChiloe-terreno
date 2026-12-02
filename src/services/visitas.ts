import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  addDoc,
  collection,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';

// Las claves EXPO_PUBLIC_FIREBASE_* van en .env (fuera de GitHub). La seguridad
// real la dan las reglas de Firestore (firestore.rules), no ocultar esta config.
const app = getApps().length
  ? getApp()
  : initializeApp({
      apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
    });

const db = getFirestore(app);
const visitasRef = collection(db, 'visitas');

export type Visita = {
  id: string;
  pacienteId: number;
  pacienteNombre: string;
  predio: string;
  motivo: string;
  observaciones: string;
  fecha: Date | null;
};

export type NuevaVisita = Omit<Visita, 'id' | 'fecha'>;

export async function registrarVisita(datos: NuevaVisita): Promise<void> {
  await addDoc(visitasRef, { ...datos, fecha: serverTimestamp() });
}

// Escucha en tiempo real las visitas más recientes. Devuelve la función para
// dejar de escuchar (sirve directo como retorno de useEffect).
// Si se pasa pacienteId, solo trae las de ese paciente (reto opcional).
export function escucharVisitas(
  alCambiar: (visitas: Visita[]) => void,
  pacienteId?: number,
  alFallar?: (e: Error) => void,
): () => void {
  const q =
    pacienteId === undefined
      ? query(visitasRef, orderBy('fecha', 'desc'), limit(50))
      : query(visitasRef, where('pacienteId', '==', pacienteId), limit(50));

  return onSnapshot(
    q,
    (snap) => {
      const lista = snap.docs.map((d) => {
        const v = d.data();
        return {
          id: d.id,
          pacienteId: v.pacienteId,
          pacienteNombre: v.pacienteNombre,
          predio: v.predio,
          motivo: v.motivo,
          observaciones: v.observaciones ?? '',
          fecha: v.fecha?.toDate() ?? null,
        } as Visita;
      });
      // Con filtro por paciente se ordena aquí para no exigir un índice compuesto.
      if (pacienteId !== undefined) {
        lista.sort((a, b) => (b.fecha?.getTime() ?? Infinity) - (a.fecha?.getTime() ?? Infinity));
      }
      alCambiar(lista);
    },
    (e) => alFallar?.(e),
  );
}
