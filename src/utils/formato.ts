/**
 * La API entrega la edad a veces como número (4), a veces como texto ("8")
 * y a veces ya escrita ("23 años y 5 meses"). Esto la deja siempre legible.
 */
export function formatearEdad(edad: number | string): string {
  const texto = String(edad).trim();
  if (/año|mes|sem|día/i.test(texto)) return texto; // ya viene con unidad
  const n = Number(texto);
  if (Number.isNaN(n)) return texto;
  return n === 1 ? '1 año' : `${n} años`;
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const dosDigitos = (n: number) => String(n).padStart(2, '0');

/**
 * Fecha corta y en español, sin depender de Intl del teléfono:
 * "Hoy, 14:32" · "Ayer, 09:05" · "2 dic 2026, 10:30".
 */
export function formatearFecha(fecha: Date | null): string {
  if (!fecha) return 'Guardando…';
  const hora = `${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}`;
  const hoy = new Date();
  const ayer = new Date(hoy);
  ayer.setDate(hoy.getDate() - 1);
  const mismoDia = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (mismoDia(fecha, hoy)) return `Hoy, ${hora}`;
  if (mismoDia(fecha, ayer)) return `Ayer, ${hora}`;
  return `${fecha.getDate()} ${MESES[fecha.getMonth()]} ${fecha.getFullYear()}, ${hora}`;
}
