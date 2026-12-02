import { Paciente } from '@/data/pacientesMock';

export type { Paciente };

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://vetchiloe-hpe0.onrender.com';

export async function obtenerPacientes(): Promise<Paciente[]> {
  const res = await fetch(`${API_URL}/api/pacientes`);
  if (!res.ok) throw new Error('Error al cargar los pacientes');
  return res.json();
}

export async function obtenerPaciente(id: string): Promise<Paciente> {
  const res = await fetch(`${API_URL}/api/pacientes/${id}`);
  if (!res.ok) throw new Error('Paciente no encontrado');
  return res.json();
}