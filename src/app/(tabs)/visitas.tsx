import { Colores, Espacio, Radio, Tipografia } from "@/constants/tema";
import { escucharVisitas, Visita } from "@/services/visitas";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function Visitas() {
  const [visitas, setVisitas] = useState<Visita[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  // queda escuchando: si se guarda una visita aparece sola, sin recargar
  useEffect(
    () =>
      escucharVisitas(
        (lista) => {
          setVisitas(lista);
          setCargando(false);
          setError(false);
        },
        () => {
          setError(true);
          setCargando(false);
        },
      ),
    [],
  );

  if (cargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={Colores.primarioOscuro} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.pantalla}
      contentContainerStyle={styles.lista}
      data={visitas}
      keyExtractor={(v) => v.id}
      ListHeaderComponent={
        error ? (
          <Text style={styles.error}>
            No se pudieron cargar las visitas. Revisa tu conexión.
          </Text>
        ) : undefined
      }
      renderItem={({item}) => (
        <View style={styles.tarjeta}>
          <Text style={styles.titulo}>
            {item.pacienteNombre} - {item.motivo}
          </Text>
          <Text style={styles.predio}>{item.predio}</Text>
          {item.observaciones !== "" && (
            <Text style={styles.observaciones}>{item.observaciones}</Text>
          )}
          <Text style={styles.fecha}>
            {item.fecha?.toLocaleString("es-CL") ?? "Guardando..."}
          </Text>
        </View>
      )}
      ListEmptyComponent={
        error ? undefined : <Text style={styles.vacio}>Aún no hay visitas.</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  pantalla: {flex: 1, backgroundColor: Colores.fondo},
  centro: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colores.fondo,
  },
  lista: {padding: Espacio.m, gap: Espacio.m},
  tarjeta: {
    padding: Espacio.m,
    gap: Espacio.xs,
    borderRadius: Radio.m,
    backgroundColor: Colores.tarjeta,
    borderWidth: 1,
    borderColor: Colores.borde,
  },
  titulo: {...Tipografia.subtitulo, color: Colores.primarioOscuro},
  predio: {...Tipografia.cuerpo, color: Colores.texto},
  observaciones: {...Tipografia.etiqueta, color: Colores.texto},
  fecha: {...Tipografia.etiqueta, color: Colores.textoSecundario},
  vacio: {
    ...Tipografia.cuerpo,
    color: Colores.textoSecundario,
    textAlign: "center",
    marginTop: Espacio.xl,
  },
  error: {
    ...Tipografia.cuerpo,
    color: Colores.alerta,
    textAlign: "center",
  },
});
