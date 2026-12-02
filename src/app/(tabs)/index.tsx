import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import TarjetaPaciente from "@/components/TarjetaPaciente";
import Boton from "@/components/Boton";
import { usePacientes } from "@/hooks/usePacientes";
import {
  Colores,
  Espacio,
  Radio,
  TAMANO_TACTIL,
  Tipografia,
} from "@/constants/tema";

export default function Pacientes() {
  const [busqueda, setBusqueda] = useState("");
  const [enfocado, setEnfocado] = useState(false);
  const { pacientes, cargando, error, recargar } = usePacientes();

  const termino = busqueda.trim().toLowerCase();
  const filtrados = pacientes.filter(
    (p) =>
      p.nombre.toLowerCase().includes(termino) ||
      p.numero_atencion.toLowerCase().includes(termino),
  );

  const total = pacientes.length;
  const etiqueta = total === 1 ? "paciente" : "pacientes";
  const resumen = termino
    ? `${filtrados.length} de ${total} ${etiqueta}`
    : `${total} ${etiqueta}`;

  if (cargando && pacientes.length === 0) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator
          size="large"
          color={Colores.primario}
          accessibilityLabel="Cargando pacientes"
        />
        <Text style={styles.aviso}>Cargando pacientes…</Text>
      </View>
    );
  }

  if (error !== null && pacientes.length === 0) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.error}>{error}</Text>
        <Boton titulo="Reintentar" onPress={recargar} />
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <View style={[styles.campo, enfocado && styles.campoEnfocado]}>
        <Ionicons
          name="search"
          size={18}
          color={Colores.textoSecundario}
          aria-hidden
        />
        <TextInput
          style={styles.buscador}
          placeholder="Buscar por nombre o N° de atención"
          placeholderTextColor={Colores.textoSecundario}
          accessibilityLabel="Buscar paciente por nombre o número de atención"
          value={busqueda}
          onChangeText={setBusqueda}
          onFocus={() => setEnfocado(true)}
          onBlur={() => setEnfocado(false)}
        />
      </View>
      {error !== null && (
        <View style={styles.banda}>
          <Text style={styles.error}>{error}</Text>
          <Boton titulo="Reintentar" onPress={recargar} />
        </View>
      )}
      <FlatList
        data={filtrados}
        keyExtractor={(p) => p.id.toString()}
        renderItem={({ item }) => <TarjetaPaciente paciente={item} />}
        contentContainerStyle={
          filtrados.length > 0 ? styles.lista : styles.sinFilas
        }
        refreshing={cargando}
        onRefresh={recargar}
        keyboardShouldPersistTaps="handled"
        ListFooterComponent={
          filtrados.length > 0 ? (
            <Text style={styles.resumen}>{resumen}</Text>
          ) : undefined
        }
        ListEmptyComponent={
          <Text style={styles.aviso}>
            {termino
              ? `Sin resultados para «${busqueda.trim()}»`
              : "No hay pacientes"}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: Espacio.m, backgroundColor: Colores.fondo },
  centrado: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Espacio.m,
    padding: Espacio.m,
    backgroundColor: Colores.fondo,
  },
  campo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Espacio.s,
    minHeight: TAMANO_TACTIL,
    backgroundColor: Colores.tarjeta,
    borderRadius: Radio.m,
    borderWidth: 1,
    borderColor: Colores.borde,
    paddingHorizontal: Espacio.m - Espacio.xs,
    marginBottom: Espacio.m,
  },
  campoEnfocado: {
    borderColor: Colores.primario,
    outlineColor: Colores.primario,
    outlineStyle: "solid",
    outlineWidth: 2,
  },
  buscador: {
    ...Tipografia.cuerpo,
    flex: 1,
    minHeight: TAMANO_TACTIL,
    color: Colores.texto,
    outlineStyle: "solid",
    outlineWidth: 0,
  },
  resumen: {
    ...Tipografia.etiqueta,
    textAlign: "center",
    color: Colores.textoSecundario,
    paddingVertical: Espacio.s,
  },
  lista: { gap: Espacio.m },
  sinFilas: { paddingVertical: Espacio.xl, paddingHorizontal: Espacio.m },
  banda: { gap: Espacio.s, marginBottom: Espacio.m },
  aviso: {
    ...Tipografia.cuerpo,
    textAlign: "center",
    color: Colores.textoSecundario,
  },
  error: {
    ...Tipografia.cuerpoFuerte,
    textAlign: "center",
    color: Colores.alerta,
  },
});
