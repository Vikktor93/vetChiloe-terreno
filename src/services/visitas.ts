import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { conectarFirebase } from './firebase';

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

type OpcionesEscucha = {
  /** Si se indica, solo se escuchan las visitas de ese paciente. */
  pacienteId?: number;
  alError?: (mensaje: string) => void;
};

const COLECCION = 'visitas';
const MAXIMO_VISITAS = 50;

function mensajeDeError(causa: unknown): string {
  const codigo = typeof causa === 'object' && causa !== null && 'code' in causa ? String(causa.code) : '';
  if (codigo.endsWith('permission-denied')) return 'La base de datos rechazó la operación. Revisa las reglas de Firestore.';
  if (codigo.endsWith('operation-not-allowed')) return 'Activa el acceso anónimo en Firebase Authentication.';
  if (codigo.endsWith('unavailable') || codigo.endsWith('network-request-failed')) return 'Sin conexión con Firebase. Revisa tu conexión.';
  return causa instanceof Error ? causa.message : 'Ocurrió un error inesperado.';
}

export async function registrarVisita(visita: NuevaVisita): Promise<string> {
  const datos = {
    pacienteId: visita.pacienteId,
    pacienteNombre: visita.pacienteNombre.trim(),
    predio: visita.predio.trim(),
    motivo: visita.motivo.trim(),
    observaciones: visita.observaciones.trim(),
  };

  if (!Number.isInteger(datos.pacienteId) || datos.pacienteId <= 0) {
    throw new Error('El paciente de la visita no es válido.');
  }
  if (!datos.pacienteNombre || !datos.predio || !datos.motivo) {
    throw new Error('Completa el predio y el motivo de la visita.');
  }

  try {
    const { db } = await conectarFirebase();
    const referencia = await addDoc(collection(db, COLECCION), { ...datos, fecha: serverTimestamp() });
    return referencia.id;
  } catch (causa) {
    throw new Error(mensajeDeError(causa));
  }
}

/**
 * Escucha en tiempo real las visitas más recientes (o las de un paciente).
 * Devuelve la función para dejar de escuchar, lista para usar en un useEffect.
 */
export function escucharVisitas(
  alCambiar: (visitas: Visita[]) => void,
  { pacienteId, alError }: OpcionesEscucha = {},
): Unsubscribe {
  let cancelado = false;
  let dejarDeEscuchar: Unsubscribe | undefined;

  conectarFirebase()
    .then(({ db }) => {
      if (cancelado) return;
      const visitas = collection(db, COLECCION);
      // Filtrar por paciente y ordenar en el teléfono evita crear un índice compuesto.
      const consulta = pacienteId === undefined
        ? query(visitas, orderBy('fecha', 'desc'), limit(MAXIMO_VISITAS))
        : query(visitas, where('pacienteId', '==', pacienteId));

      dejarDeEscuchar = onSnapshot(
        consulta,
        (snapshot) => {
          const lista = snapshot.docs.map((documento): Visita => {
            // 'estimate' muestra una hora local mientras el servidor confirma la escritura.
            const datos = documento.data({ serverTimestamps: 'estimate' });
            return {
              id: documento.id,
              pacienteId: Number(datos.pacienteId),
              pacienteNombre: String(datos.pacienteNombre ?? ''),
              predio: String(datos.predio ?? ''),
              motivo: String(datos.motivo ?? ''),
              observaciones: String(datos.observaciones ?? ''),
              fecha: (datos.fecha as Timestamp | null | undefined)?.toDate() ?? null,
            };
          });
          lista.sort((a, b) => (b.fecha?.getTime() ?? 0) - (a.fecha?.getTime() ?? 0));
          alCambiar(lista);
        },
        (causa) => alError?.(mensajeDeError(causa)),
      );
    })
    .catch((causa) => {
      if (!cancelado) alError?.(mensajeDeError(causa));
    });

  return () => {
    cancelado = true;
    dejarDeEscuchar?.();
  };
}
