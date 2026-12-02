import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export interface Visita {
  id: string;
  pacienteId: string;
  nombre: string;
  predio: string;
  motivo: string;
  fecha?: Timestamp | null;
}

export interface NuevaVisita {
  pacienteId: string;
  nombre: string;
  predio: string;
  motivo: string;
}

export async function registrarVisita(datos: NuevaVisita): Promise<string> {
  const docRef = await addDoc(collection(db, 'visitas'), {
    ...datos,
    fecha: serverTimestamp(),
  });
  return docRef.id;
}

export function escucharVisitas(callback: (visitas: Visita[]) => void) {
  const q = query(collection(db, 'visitas'), orderBy('fecha', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const lista: Visita[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Visita, 'id'>),
    }));
    callback(lista);
  });
}