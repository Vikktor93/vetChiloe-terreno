import { Colors, Spacing } from '@/constants/tema';
import type { Visita } from '@/services/visitas';
import { StyleSheet, Text, View } from 'react-native';

type Props = { visita: Visita; mostrarPaciente?: boolean };

export default function TarjetaVisita({ visita, mostrarPaciente = true }: Props) {
  const fecha = visita.fecha?.toLocaleString('es-CL') ?? 'Guardando…';

  return (
    <View style={styles.tarjeta}>
      <Text style={styles.titulo}>
        {mostrarPaciente ? `${visita.pacienteNombre} - ${visita.motivo}` : visita.motivo}
      </Text>
      <Text style={styles.detalle}>Predio: {visita.predio}</Text>
      {visita.observaciones !== '' && <Text style={styles.detalle}>{visita.observaciones}</Text>}
      <Text style={styles.fecha}>{fecha}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    gap: Spacing.xs,
    padding: Spacing.md,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  titulo: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  detalle: { color: Colors.text, fontSize: 15 },
  fecha: { color: Colors.textSecondary, fontSize: 13 },
});
