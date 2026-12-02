import { useEffect, useState } from 'react';
import { escucharVisitas, type Visita } from '@/services/visitas';
import { describirError, type ErrorApp } from '@/services/errores';

type Estado = { clave: string; visitas: Visita[]; error: ErrorApp | null; listo: boolean };

/**
 * Visitas en tiempo real (onSnapshot). Si se pasa pacienteId, solo las de ese
 * paciente. Se desuscribe solo al salir de la pantalla.
 */
export function useVisitas(pacienteId?: number) {
  const clave = String(pacienteId ?? 'todas');
  const [estado, setEstado] = useState<Estado>({ clave, visitas: [], error: null, listo: false });

  useEffect(() => {
    // El estado solo cambia dentro de los callbacks (cuando llegan datos o un error).
    return escucharVisitas(
      (visitas) => setEstado({ clave, visitas, error: null, listo: true }),
      {
        pacienteId,
        alError: (e) => setEstado({ clave, visitas: [], error: describirError(e), listo: true }),
      }
    );
  }, [clave, pacienteId]);

  // Si cambió el paciente, lo anterior ya no sirve: todavía estamos cargando.
  const actual = estado.clave === clave ? estado : null;
  return {
    visitas: actual?.visitas ?? [],
    error: actual?.error ?? null,
    cargando: !actual?.listo,
  };
}
