import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Boton from "@/components/Boton";
import TarjetaVisita from "@/components/TarjetaVisita";
import { firebaseConfigurado } from "@/services/firebase";
import { escucharVisitas } from "@/services/visitas";
import type { Visita } from "@/types/visita";
import {
  Colores,
  Espacio,
  TAMANO_TACTIL,
  Tipografia,
} from "@/constants/tema";

type Estado = {
  visitas: Visita[];
  cargando: boolean;
  error: string | null;
};

const INICIAL: Estado = { visitas: [], cargando: true, error: null };

export default function Visitas() {
  const [estado, setEstado] = useState<Estado>(INICIAL);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!firebaseConfigurado) return;

    let activo = true;

    const cancelar = escucharVisitas(
      (visitas) => {
        if (activo) setEstado({ visitas, cargando: false, error: null });
      },
      (mensaje) => {
        if (activo) {
          setEstado((previo) => ({ ...previo, cargando: false, error: mensaje }));
        }
      },
    );

    return () => {
      activo = false;
      cancelar();
    };
  }, [intento]);

  function reintentar() {
    setEstado(INICIAL);
    setIntento((n) => n + 1);
  }

  if (!firebaseConfigurado) {
    return (
      <View style={styles.centrado}>
        <Ionicons
          name="cloud-offline-outline"
          size={TAMANO_TACTIL}
          color={Colores.primario}
        />
        <Text style={styles.titulo}>Falta configurar Firebase</Text>
        <Text style={styles.texto}>
          Agrega las variables EXPO_PUBLIC_FIREBASE_* al archivo .env y vuelve a
          abrir la aplicación.
        </Text>
      </View>
    );
  }

  if (estado.error !== null) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.texto}>{estado.error}</Text>
        <Boton titulo="Reintentar" onPress={reintentar} />
      </View>
    );
  }

  if (estado.cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator
          size="large"
          color={Colores.primario}
          accessibilityLabel="Cargando visitas"
        />
      </View>
    );
  }

  return (
    <FlatList
      data={estado.visitas}
      keyExtractor={(visita) => visita.id}
      renderItem={({ item }) => <TarjetaVisita visita={item} />}
      contentContainerStyle={styles.lista}
      ListHeaderComponent={<Text style={styles.titulo}>Visitas a predios</Text>}
      ListEmptyComponent={
        <View style={styles.vacio}>
          <Ionicons
            name="map-outline"
            size={TAMANO_TACTIL}
            color={Colores.primario}
          />
          <Text style={styles.texto}>
            Aún no hay visitas. Abre la ficha de un paciente y registra la
            primera.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  lista: {
    padding: Espacio.m,
    gap: Espacio.s,
    flexGrow: 1,
    backgroundColor: Colores.fondo,
  },
  centrado: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Espacio.s,
    padding: Espacio.m,
    backgroundColor: Colores.fondo,
  },
  vacio: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Espacio.s,
    paddingVertical: Espacio.xl,
  },
  titulo: { ...Tipografia.subtitulo, color: Colores.texto },
  texto: {
    ...Tipografia.cuerpo,
    color: Colores.textoSecundario,
    textAlign: "center",
  },
});
