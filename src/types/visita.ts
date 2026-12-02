export type Visita = {
  id: string;
  pacienteId: number;
  pacienteNombre: string;
  predio: string;
  motivo: string;
  observaciones: string;
  fecha: Date | null;
};

export type NuevaVisita = Omit<Visita, "id" | "fecha">;
