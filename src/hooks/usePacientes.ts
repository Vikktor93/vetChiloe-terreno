import { useState, useEffect, useCallback } from 'react';
import { obtenerPacientes, Paciente } from '../services/api';

export function usePacientes() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await obtenerPacientes();
      setPacientes(data);
    } catch (e: any) {
      setError(e.message || 'No se pudieron cargar los pacientes.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { pacientes, cargando, error, recargar };
}