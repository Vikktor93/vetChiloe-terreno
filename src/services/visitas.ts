import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  Query,
  QueryDocumentSnapshot,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { asegurarSesion, db } from "./firebase";

export type Visita = {
  id: string;
  pacienteId: number;
  pacienteNombre: string;
  predio: string;
  motivo: string;
  observaciones: string;
  fecha: Date | null;
};

// el formulario no manda id ni fecha, eso lo pone firestore
export type NuevaVisita = Omit<Visita, "id" | "fecha">;

const coleccion = collection(db, "visitas");

// pasa un documento de firestore a nuestro tipo Visita
function aVisita(doc: QueryDocumentSnapshot): Visita {
  // "estimate" evita que la fecha llegue null mientras el servidor confirma
  const datos = doc.data({serverTimestamps: "estimate"});
  return {
    id: doc.id,
    pacienteId: datos.pacienteId,
    pacienteNombre: datos.pacienteNombre,
    predio: datos.predio,
    motivo: datos.motivo,
    observaciones: datos.observaciones ?? "",
    fecha: datos.fecha ? datos.fecha.toDate() : null,
  };
}

export async function registrarVisita(visita: NuevaVisita) {
  await asegurarSesion();
  // la fecha la pone el servidor, no el telefono
  await addDoc(coleccion, {...visita, fecha: serverTimestamp()});
}

// se queda escuchando una consulta y devuelve la funcion para dejar de escuchar
function escuchar(
  consulta: Query,
  alCambiar: (visitas: Visita[]) => void,
  alFallar?: (e: Error) => void,
) {
  let activo = true;
  let cancelar = () => {};

  asegurarSesion()
    .then(() => {
      if (!activo) return;
      cancelar = onSnapshot(
        consulta,
        (snap) => alCambiar(snap.docs.map(aVisita)),
        (e) => alFallar?.(e),
      );
    })
    .catch((e) => alFallar?.(e));

  return () => {
    activo = false;
    cancelar();
  };
}

// las 30 visitas mas recientes, de todos los pacientes
export function escucharVisitas(
  alCambiar: (visitas: Visita[]) => void,
  alFallar?: (e: Error) => void,
) {
  const consulta = query(coleccion, orderBy("fecha", "desc"), limit(30));
  return escuchar(consulta, alCambiar, alFallar);
}

// reto opcional: solo las visitas de un paciente
// se ordena aca y no en firestore, asi no hace falta crear un indice compuesto
export function escucharVisitasDePaciente(
  pacienteId: number,
  alCambiar: (visitas: Visita[]) => void,
  alFallar?: (e: Error) => void,
) {
  const consulta = query(coleccion, where("pacienteId", "==", pacienteId));
  return escuchar(
    consulta,
    (visitas) =>
      alCambiar(
        visitas.sort(
          (a, b) => (b.fecha?.getTime() ?? 0) - (a.fecha?.getTime() ?? 0),
        ),
      ),
    alFallar,
  );
}
