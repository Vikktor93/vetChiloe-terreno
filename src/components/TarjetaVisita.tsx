import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colores, Espacio, Radio, Tipografia } from "@/constants/tema";
import type { Visita } from "@/types/visita";

function formatearFecha(fecha: Date | null): string {
  if (!fecha) return "Registrando la fecha…";

  return fecha.toLocaleString("es-CL", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function TarjetaVisita({ visita }: { visita: Visita }) {
  return (
    <View style={styles.tarjeta}>
      <Text style={styles.titulo} numberOfLines={2}>
        {visita.pacienteNombre} · {visita.motivo}
      </Text>

      <View style={styles.fila}>
        <Ionicons
          name="leaf-outline"
          size={16}
          color={Colores.textoSecundario}
        />
        <Text style={styles.dato} numberOfLines={1}>
          {visita.predio}
        </Text>
      </View>

      <View style={styles.fila}>
        <Ionicons
          name="time-outline"
          size={16}
          color={Colores.textoSecundario}
        />
        <Text style={styles.fecha}>{formatearFecha(visita.fecha)}</Text>
      </View>

      {visita.observaciones !== "" ? (
        <Text style={styles.observaciones} numberOfLines={2}>
          {visita.observaciones}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: Colores.tarjeta,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: Radio.m,
    padding: Espacio.m,
    gap: Espacio.s,
  },
  titulo: { ...Tipografia.cuerpoFuerte, color: Colores.texto },
  fila: { flexDirection: "row", alignItems: "center", gap: Espacio.xs },
  dato: { ...Tipografia.cuerpo, flex: 1, color: Colores.texto },
  fecha: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  observaciones: {
    ...Tipografia.etiqueta,
    color: Colores.textoSecundario,
  },
});
