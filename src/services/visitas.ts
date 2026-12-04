import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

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

const COLECCION_VISITAS = 'visitas';

export async function registrarVisita(datos: NuevaVisita): Promise<void> {
  await addDoc(collection(db, COLECCION_VISITAS), {
    ...datos,
    fecha: serverTimestamp(),
  });
}

export function escucharVisitas(callback: (visitas: Visita[]) => void): () => void {
  const q = query(collection(db, COLECCION_VISITAS), orderBy('fecha', 'desc'));

  return onSnapshot(q, (snapshot) => {
    const lista: Visita[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      const fechaTimestamp = data.fecha as Timestamp | null | undefined;

      return {
        id: doc.id,
        pacienteId: Number(data.pacienteId),
        pacienteNombre: String(data.pacienteNombre ?? ''),
        predio: String(data.predio ?? ''),
        motivo: String(data.motivo ?? ''),
        observaciones: String(data.observaciones ?? ''),
        fecha: fechaTimestamp ? fechaTimestamp.toDate() : null,
      };
    });

    callback(lista);
  });
}