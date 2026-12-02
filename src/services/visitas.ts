import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  type DocumentData,
  type QueryConstraint,
  type QueryDocumentSnapshot,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import {
  asegurarSesion,
  conexionFirestore,
  mensajeFirebase,
} from "@/services/firebase";
import type { NuevaVisita, Visita } from "@/types/visita";

const COLECCION = "visitas";
const MAXIMO = 50;

function aVisita(doc: QueryDocumentSnapshot<DocumentData>): Visita {
  const datos = doc.data({ serverTimestamps: "estimate" });
  const fecha = datos.fecha as Timestamp | null | undefined;

  return {
    id: doc.id,
    pacienteId: Number(datos.pacienteId),
    pacienteNombre: String(datos.pacienteNombre),
    predio: String(datos.predio),
    motivo: String(datos.motivo),
    observaciones:
      typeof datos.observaciones === "string" ? datos.observaciones : "",
    fecha: fecha ? fecha.toDate() : null,
  };
}

export async function registrarVisita(visita: NuevaVisita): Promise<string> {
  const predio = visita.predio.trim();
  const motivo = visita.motivo.trim();

  if (!predio || !motivo) {
    throw new Error("Completa el predio y el motivo de la visita.");
  }

  await asegurarSesion();

  try {
    const referencia = await addDoc(
      collection(conexionFirestore(), COLECCION),
      {
        pacienteId: visita.pacienteId,
        pacienteNombre: visita.pacienteNombre.trim(),
        predio,
        motivo,
        observaciones: visita.observaciones.trim(),
        fecha: serverTimestamp(),
      },
    );

    return referencia.id;
  } catch (causa) {
    throw new Error(mensajeFirebase(causa));
  }
}

export function escucharVisitas(
  alCambiar: (visitas: Visita[]) => void,
  alFallar: (mensaje: string) => void,
  pacienteId?: number,
): Unsubscribe {
  let activo = true;
  let cancelar: Unsubscribe = () => {};

  asegurarSesion()
    .then(() => {
      if (!activo) return;

      const filtros: QueryConstraint[] = [orderBy("fecha", "desc")];

      if (pacienteId !== undefined) {
        filtros.unshift(where("pacienteId", "==", pacienteId));
      }

      filtros.push(limit(MAXIMO));

      cancelar = onSnapshot(
        query(collection(conexionFirestore(), COLECCION), ...filtros),
        (instantanea) => {
          alCambiar(instantanea.docs.map(aVisita));
        },
        (causa) => {
          alFallar(mensajeFirebase(causa));
        },
      );
    })
    .catch((causa: unknown) => {
      if (activo) {
        alFallar(causa instanceof Error ? causa.message : mensajeFirebase(causa));
      }
    });

  return () => {
    activo = false;
    cancelar();
  };
}
