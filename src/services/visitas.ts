import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
  where,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { mensajeErrorFirebase } from "./firebaseErrors";
import { asegurarSesionFirebase, db } from "./firebaseconfig";

export interface NuevaVisita {
  pacienteId: string;
  paciente: string;
  especie: string;
  fechaVisita: Date;
  hora: string;
  direccion: string;
  predio: string;
  motivo: string;
  primeraVisita: boolean;
  notas: string;
  estado: "Pendiente" | "En curso" | "Realizada" | "Cancelada";
  duracion: string;
}

export interface Visita extends Omit<NuevaVisita, "fechaVisita"> {
  id: string;
  ownerUid: string;
  fecha: Date | null;
  fechaVisita: Date | null;
}

const visitasRef = collection(db, "visitas");

export async function registrarVisita(datos: NuevaVisita) {
  const predio = datos.predio.trim();
  const motivo = datos.motivo.trim();

  if (!predio) {
    throw new Error("Indica el predio o terreno de la visita.");
  }
  if (!motivo) {
    throw new Error("Selecciona o especifica el motivo de la visita.");
  }

  const usuario = await asegurarSesionFirebase();
  return addDoc(visitasRef, {
    ...datos,
    direccion: predio,
    predio,
    motivo,
    ownerUid: usuario.uid,
    fecha: serverTimestamp(),
  });
}

export function escucharVisitas(
  alCambiar: (visitas: Visita[]) => void,
  alError?: (error: Error) => void,
) {
  let cancelado = false;
  let dejarDeEscuchar: (() => void) | undefined;

  void asegurarSesionFirebase()
    .then((usuario: User) => {
      if (cancelado) {
        return;
      }

      const q = query(
        visitasRef,
        where("ownerUid", "==", usuario.uid),
        orderBy("fecha", "desc"),
        limit(50),
      );
      dejarDeEscuchar = onSnapshot(
        q,
        (snap) => {
          alCambiar(
            snap.docs.map((documento) => {
              const datos = documento.data({ serverTimestamps: "estimate" });
              const fecha = datos.fecha as Timestamp | null;
              const fechaVisita = datos.fechaVisita as Timestamp | null;
              return {
                id: documento.id,
                ...datos,
                fecha: fecha?.toDate() ?? null,
                fechaVisita: fechaVisita?.toDate() ?? null,
              } as Visita;
            }),
          );
        },
        (error) => {
          console.error("No se pudieron escuchar las visitas de Firebase.", error);
          alError?.(new Error(mensajeErrorFirebase(error)));
        },
      );
    })
    .catch((error: unknown) => {
      console.error("No se pudo iniciar la sesión de Firebase.", error);
      alError?.(
        new Error(mensajeErrorFirebase(error)),
      );
    });

  return () => {
    cancelado = true;
    dejarDeEscuchar?.();
  };
}
