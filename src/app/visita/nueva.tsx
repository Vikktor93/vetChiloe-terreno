import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Boton from "@/components/Boton";
import { registrarVisita } from "@/services/visitas";
import {
  Colores,
  Espacio,
  Radio,
  TAMANO_TACTIL,
  Tipografia,
} from "@/constants/tema";

export default function NuevaVisita() {
  const { pacienteId, nombre } = useLocalSearchParams<{
    pacienteId: string;
    nombre: string;
  }>();
  const insets = useSafeAreaInsets();
  const [predio, setPredio] = useState("");
  const [motivo, setMotivo] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valido = predio.trim() !== "" && motivo.trim() !== "";

  async function guardar() {
    if (!valido || guardando) return;

    setGuardando(true);
    setError(null);

    try {
      await registrarVisita({
        pacienteId: Number(pacienteId),
        pacienteNombre: nombre,
        predio: predio.trim(),
        motivo: motivo.trim(),
        observaciones: observaciones.trim(),
      });
      router.back();
    } catch (causa) {
      const mensaje =
        causa instanceof Error ? causa.message : "No se pudo guardar la visita.";
      setError(mensaje);
      Alert.alert("No se pudo guardar", mensaje);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen options={{ title: "Nueva visita" }} />
      <ScrollView
        contentContainerStyle={[
          styles.contenedor,
          { paddingBottom: insets.bottom + Espacio.xl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.paciente}>Paciente: {nombre}</Text>

        <View style={styles.campo}>
          <Text style={styles.etiqueta}>Predio *</Text>
          <TextInput
            style={styles.entrada}
            value={predio}
            onChangeText={setPredio}
            placeholder="Nombre del predio o terreno"
            placeholderTextColor={Colores.textoSecundario}
            accessibilityLabel="Predio"
            editable={!guardando}
            maxLength={120}
            returnKeyType="next"
          />
        </View>

        <View style={styles.campo}>
          <Text style={styles.etiqueta}>Motivo *</Text>
          <TextInput
            style={styles.entrada}
            value={motivo}
            onChangeText={setMotivo}
            placeholder="Motivo de la visita"
            placeholderTextColor={Colores.textoSecundario}
            accessibilityLabel="Motivo"
            editable={!guardando}
            maxLength={200}
            returnKeyType="next"
          />
        </View>

        <View style={styles.campo}>
          <Text style={styles.etiqueta}>Observaciones</Text>
          <TextInput
            style={[styles.entrada, styles.entradaAlta]}
            value={observaciones}
            onChangeText={setObservaciones}
            placeholder="Opcional"
            placeholderTextColor={Colores.textoSecundario}
            accessibilityLabel="Observaciones"
            editable={!guardando}
            maxLength={500}
            multiline
            textAlignVertical="top"
          />
        </View>

        {error !== null ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}

        <Boton
          titulo="Guardar visita"
          onPress={guardar}
          deshabilitado={!valido}
          cargando={guardando}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo },
  contenedor: {
    padding: Espacio.m,
    gap: Espacio.m,
  },
  paciente: { ...Tipografia.subtitulo, color: Colores.primario },
  campo: { gap: Espacio.xs },
  etiqueta: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  entrada: {
    minHeight: TAMANO_TACTIL,
    paddingHorizontal: Espacio.m,
    paddingVertical: Espacio.s,
    backgroundColor: Colores.tarjeta,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: Radio.m,
    ...Tipografia.cuerpo,
    color: Colores.texto,
  },
  entradaAlta: { minHeight: TAMANO_TACTIL * 2 },
  error: {
    ...Tipografia.cuerpo,
    color: Colores.primario,
  },
});
