import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Presionable from '@/components/Presionable';
import type { Visita } from '@/services/visitas';
import { formatearFecha } from '@/utils/formato';
import { Colores, Espacio, Radio, Tipografia } from '@/constants/tema';

type Props = {
  visita: Visita;
  /** En la ficha ya se sabe el paciente: no se repite su nombre. */
  mostrarPaciente?: boolean;
};

/** Una visita del historial. Tocarla abre la ficha del paciente. */
export default function TarjetaVisita({ visita, mostrarPaciente = true }: Props) {
  const fecha = formatearFecha(visita.fecha);
  const contenido = (
    <>
      <View style={styles.linea}>
        <View style={styles.punto} />
      </View>
      <View style={styles.info}>
        <View style={styles.filaSuperior}>
          <Text style={styles.motivo} numberOfLines={1}>
            {visita.motivo}
          </Text>
          <Text style={styles.fecha}>{fecha}</Text>
        </View>
        {mostrarPaciente && (
          <View style={styles.fila}>
            <Ionicons name="paw" size={14} color={Colores.acento} />
            <Text style={styles.paciente}>{visita.pacienteNombre}</Text>
          </View>
        )}
        <View style={styles.fila}>
          <Ionicons name="location-outline" size={14} color={Colores.textoSecundario} />
          <Text style={styles.predio} numberOfLines={1}>
            {visita.predio}
          </Text>
        </View>
        {visita.observaciones ? (
          <Text style={styles.observaciones} numberOfLines={2}>
            {visita.observaciones}
          </Text>
        ) : null}
      </View>
    </>
  );

  const etiqueta = `Visita: ${visita.motivo}, ${mostrarPaciente ? `${visita.pacienteNombre}, ` : ''}${visita.predio}, ${fecha}`;

  if (!mostrarPaciente) {
    return (
      <View style={styles.tarjeta} accessible accessibilityLabel={etiqueta}>
        {contenido}
      </View>
    );
  }

  return (
    <Presionable
      onPress={() => router.push(`/paciente/${visita.pacienteId}`)}
      fondo={{ normal: Colores.tarjeta, activo: Colores.tarjetaActiva }}
      borde={{ normal: Colores.borde, activo: Colores.acento }}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityHint="Abre la ficha del paciente"
      style={styles.tarjeta}>
      {contenido}
    </Presionable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    gap: Espacio.m,
    padding: Espacio.m,
    borderRadius: Radio.l,
    borderWidth: 1,
    borderColor: Colores.borde,
    backgroundColor: Colores.tarjeta,
  },
  linea: { alignItems: 'center', paddingTop: 6 },
  punto: {
    width: 10,
    height: 10,
    borderRadius: Radio.completo,
    backgroundColor: Colores.acento,
    borderWidth: 2,
    borderColor: Colores.acentoSuave,
  },
  info: { flex: 1, gap: Espacio.xs },
  filaSuperior: { flexDirection: 'row', alignItems: 'baseline', gap: Espacio.s },
  motivo: { ...Tipografia.subtitulo, flex: 1, color: Colores.texto },
  fecha: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  fila: { flexDirection: 'row', alignItems: 'center', gap: Espacio.xs },
  paciente: { ...Tipografia.etiqueta, fontWeight: '700', color: Colores.acento },
  predio: { ...Tipografia.etiqueta, flex: 1, color: Colores.textoSecundario },
  observaciones: { ...Tipografia.etiqueta, color: Colores.texto, marginTop: Espacio.xs },
});
