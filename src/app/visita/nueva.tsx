import Boton from "@/components/Boton";
import {
  Colores,
  Espacio,
  Radio,
  TAMANO_TACTIL,
  Tipografia,
} from "@/constants/tema";
import { registrarVisita } from "@/services/visitas";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput } from "react-native";

export default function NuevaVisita() {
  const {pacienteId, nombre} = useLocalSearchParams<{
    pacienteId: string;
    nombre: string;
  }>();
  const [predio, setPredio] = useState("");
  const [motivo, setMotivo] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [guardando, setGuardando] = useState(false);

  // predio y motivo son obligatorios, observaciones no
  const valido = predio.trim() !== "" && motivo.trim() !== "";

  async function guardar() {
    setGuardando(true);
    try {
      await registrarVisita({
        pacienteId: Number(pacienteId),
        pacienteNombre: nombre,
        predio: predio.trim(),
        motivo: motivo.trim(),
        observaciones: observaciones.trim(),
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      Alert.alert("No se pudo guardar", "Revisa tu conexión.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <ScrollView
      style={styles.pantalla}
      contentContainerStyle={styles.contenedor}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.paciente}>Paciente: {nombre}</Text>

      <Text style={styles.etiqueta}>Predio *</Text>
      <TextInput
        style={styles.campo}
        value={predio}
        onChangeText={setPredio}
        placeholder="Ej: Fundo Los Alerces, Dalcahue"
        placeholderTextColor={Colores.textoSecundario}
        accessibilityLabel="Predio, obligatorio"
      />

      <Text style={styles.etiqueta}>Motivo *</Text>
      <TextInput
        style={styles.campo}
        value={motivo}
        onChangeText={setMotivo}
        placeholder="Ej: Control de herida"
        placeholderTextColor={Colores.textoSecundario}
        accessibilityLabel="Motivo, obligatorio"
      />

      <Text style={styles.etiqueta}>Observaciones</Text>
      <TextInput
        style={[styles.campo, styles.campoLargo]}
        value={observaciones}
        onChangeText={setObservaciones}
        placeholder="Opcional"
        placeholderTextColor={Colores.textoSecundario}
        multiline
        textAlignVertical="top"
        accessibilityLabel="Observaciones, opcional"
      />

      <Text style={styles.nota}>* Campos obligatorios</Text>

      <Boton
        titulo="Guardar visita"
        onPress={guardar}
        deshabilitado={!valido}
        cargando={guardando}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: {flex: 1, backgroundColor: Colores.fondo},
  contenedor: {padding: Espacio.l, gap: Espacio.s},
  paciente: {
    ...Tipografia.subtitulo,
    color: Colores.primarioOscuro,
    marginBottom: Espacio.s,
  },
  etiqueta: {...Tipografia.etiqueta, color: Colores.texto, fontWeight: "600"},
  campo: {
    ...Tipografia.cuerpo,
    minHeight: TAMANO_TACTIL,
    backgroundColor: Colores.tarjeta,
    borderRadius: Radio.m,
    borderWidth: 1,
    borderColor: Colores.borde,
    paddingHorizontal: Espacio.m,
    color: Colores.texto,
    marginBottom: Espacio.s,
  },
  campoLargo: {minHeight: 112, paddingTop: Espacio.m},
  nota: {
    ...Tipografia.etiqueta,
    color: Colores.textoSecundario,
    marginBottom: Espacio.s,
  },
});
