import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Boton from '@/components/Boton';
import { registrarVisita } from '@/services/visitas';
import { vibrar } from '@/utils/haptics';
import { Colores, Espacio, Radio, Tipografia, TAMANO_TACTIL } from '@/constants/tema';

export default function NuevaVisita() {
  const { pacienteId, nombre } =
    useLocalSearchParams<{ pacienteId: string; nombre: string }>();
  const [predio, setPredio] = useState('');
  const [motivo, setMotivo] = useState('');
  const [guardando, setGuardando] = useState(false);
  const valido = predio.trim() !== '' && motivo.trim() !== '';

  async function guardar() {
    setGuardando(true);
    try {
      await registrarVisita({
        pacienteId: Number(pacienteId), pacienteNombre: nombre,
        predio: predio.trim(), motivo: motivo.trim(), observaciones: '',
      });
      vibrar.exito();
      router.back();
    } catch {
      vibrar.error();
      Alert.alert('No se pudo guardar', 'Revisa tu conexión.');
    } finally {
      setGuardando(false);
    }
  }

  // maxLength: los mismos límites que firestore.rules
  return (
    <ScrollView
      style={styles.pantalla}
      contentContainerStyle={styles.contenedor}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets>
      <Text style={styles.paciente}>Paciente: {nombre}</Text>
      <Text style={styles.etiqueta}>Predio *</Text>
      <TextInput style={styles.campo} value={predio} onChangeText={setPredio}
        maxLength={100} accessibilityLabel="Predio" />
      <Text style={styles.etiqueta}>Motivo *</Text>
      <TextInput style={styles.campo} value={motivo} onChangeText={setMotivo}
        maxLength={200} accessibilityLabel="Motivo" />
      <Boton titulo="Guardar visita" onPress={guardar}
        deshabilitado={!valido} cargando={guardando} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: { backgroundColor: Colores.fondo },
  contenedor: { padding: Espacio.l, gap: Espacio.s },
  paciente: { ...Tipografia.subtitulo, color: Colores.primario, marginBottom: Espacio.s },
  etiqueta: { ...Tipografia.cuerpo, color: Colores.textoSecundario },
  campo: {
    ...Tipografia.cuerpo, minHeight: TAMANO_TACTIL, paddingHorizontal: Espacio.m,
    backgroundColor: Colores.tarjeta, color: Colores.texto,
    borderWidth: 1, borderColor: Colores.borde, borderRadius: Radio.m,
    marginBottom: Espacio.s,
  },
});
