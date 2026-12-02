export type Visita = {
  id: string;
  pacienteId: number;
  pacienteNombre: string;
  predio: string;
  motivo: string;
  observaciones: string;
  fecha: string | null;
};

export type NuevaVisita = {
  pacienteId: number;
  pacienteNombre: string;
  predio: string;
  motivo: string;
  observaciones?: string;
};

const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error(
    'Falta configurar EXPO_PUBLIC_API_URL en el archivo .env'
  );
}

async function solicitar<T>(
  ruta: string,
  opciones?: RequestInit
): Promise<T> {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...opciones?.headers,
    },
  });

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje || `Error ${respuesta.status}: solicitud fallida`
    );
  }

  return datos as T;
}

export async function registrarVisita(
  visita: NuevaVisita
): Promise<Visita> {
  return solicitar<Visita>('/api/visitas', {
    method: 'POST',
    body: JSON.stringify(visita),
  });
}

export async function escucharVisitas(
  actualizar: (visitas: Visita[]) => void
): Promise<() => void> {
  let activo = true;

  const cargar = async () => {
    try {
      const visitas = await solicitar<Visita[]>('/api/visitas');

      if (activo) {
        actualizar(visitas);
      }
    } catch (error) {
      console.error('Error al cargar visitas:', error);
    }
  };

  await cargar();

  // Actualiza el historial periódicamente mientras la pantalla está abierta.
  const intervalo = setInterval(cargar, 10000);

  return () => {
    activo = false;
    clearInterval(intervalo);
  };
}
