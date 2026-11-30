import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  type QueryConstraint,
} from 'firebase/firestore';
import { db } from '@/services/firebase';
import { ErrorApi } from '@/services/errores';

// ---- Modelo del documento (colección "visitas") ----
// Una visita se lee siempre junta (paciente + predio + motivo), por eso todo
// va embebido en el mismo documento: "lo que se lee junto, se guarda junto".
// pacienteNombre se copia (desnormaliza) para listar sin consultar la API.
export type Visita = {
  id: string;
  pacienteId: number;
  pacienteNombre: string;
  predio: string;
  motivo: string;
  observaciones: string;
  fecha: Date | null;
};

/** Lo que envía el formulario: sin id (lo crea Firestore) ni fecha (la pone el servidor). */
export type NuevaVisita = Omit<Visita, 'id' | 'fecha'>;

const COLECCION = 'visitas';
const MAXIMO = 50;

function coleccionVisitas() {
  if (!db) {
    throw new ErrorApi('configuracion', 'Faltan las variables EXPO_PUBLIC_FIREBASE_* en el archivo .env');
  }
  return collection(db, COLECCION);
}

/** Crea una visita. Firestore genera el id y el servidor pone la fecha. */
export async function registrarVisita(datos: NuevaVisita): Promise<string> {
  try {
    const ref = await addDoc(coleccionVisitas(), {
      pacienteId: datos.pacienteId,
      pacienteNombre: datos.pacienteNombre,
      predio: datos.predio.trim(),
      motivo: datos.motivo.trim(),
      observaciones: datos.observaciones.trim(),
      fecha: serverTimestamp(), // la hora la pone el servidor, no el teléfono
    });
    return ref.id;
  } catch (e) {
    throw traducirError(e);
  }
}

type Opciones = {
  /** Solo las visitas de este paciente (reto opcional de la ficha). */
  pacienteId?: number;
  alError?: (e: ErrorApi) => void;
};

/**
 * Escucha las visitas más recientes en tiempo real: cada vez que alguien
 * registra una, onSnapshot vuelve a llamar a alCambiar sin recargar.
 * Devuelve la función para dejar de escuchar (va en el return del useEffect).
 */
export function escucharVisitas(
  alCambiar: (visitas: Visita[]) => void,
  { pacienteId, alError }: Opciones = {}
): () => void {
  let ref;
  try {
    ref = coleccionVisitas();
  } catch (e) {
    alError?.(traducirError(e));
    return () => {};
  }

  // Con filtro por paciente no se ordena en la consulta (evita exigir un
  // índice compuesto en Firestore): se ordena aquí, son pocas visitas.
  const restricciones: QueryConstraint[] =
    pacienteId === undefined
      ? [orderBy('fecha', 'desc'), limit(MAXIMO)]
      : [where('pacienteId', '==', pacienteId), limit(MAXIMO)];

  return onSnapshot(
    query(ref, ...restricciones),
    (snap) => {
      const visitas = snap.docs.map((d) => {
        // 'estimate': mientras el servidor confirma la hora, usa la del teléfono
        const datos = d.data({ serverTimestamps: 'estimate' });
        return {
          id: d.id,
          pacienteId: Number(datos.pacienteId),
          pacienteNombre: String(datos.pacienteNombre ?? ''),
          predio: String(datos.predio ?? ''),
          motivo: String(datos.motivo ?? ''),
          observaciones: String(datos.observaciones ?? ''),
          fecha: datos.fecha?.toDate?.() ?? null,
        } satisfies Visita;
      });
      if (pacienteId !== undefined) {
        visitas.sort((a, b) => (b.fecha?.getTime() ?? 0) - (a.fecha?.getTime() ?? 0));
      }
      alCambiar(visitas);
    },
    (e) => alError?.(traducirError(e))
  );
}

/** Traduce los códigos de Firebase a los tipos de error que ya muestra la app. */
function traducirError(e: unknown): ErrorApi {
  if (e instanceof ErrorApi) return e;
  const codigo = (e as { code?: string })?.code ?? '';
  const mensaje = e instanceof Error ? e.message : String(e);
  if (codigo === 'permission-denied') {
    return new ErrorApi('permiso', `Firestore rechazó la operación (${codigo})`);
  }
  if (codigo === 'unavailable' || codigo === 'deadline-exceeded') {
    return new ErrorApi('sin-conexion', `Firestore no disponible (${codigo})`);
  }
  return new ErrorApi('desconocido', codigo ? `${codigo}: ${mensaje}` : mensaje);
}
