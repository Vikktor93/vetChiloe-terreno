import { escucharVisitas, type Visita } from '@/services/visitas';
import { useEffect, useState } from 'react';

export function useVisitas(pacienteId?: number) {
  const [visitas, setVisitas] = useState<Visita[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => escucharVisitas(
    (lista) => {
      setVisitas(lista);
      setError(null);
      setCargando(false);
    },
    {
      pacienteId,
      alError: (mensaje) => {
        setError(mensaje);
        setCargando(false);
      },
    },
  ), [pacienteId]);

  return { visitas, cargando, error };
}
