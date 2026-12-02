import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import Boton from '@/components/Boton';
import { Colores, Espacio, Radio, TAMANO_TACTIL, Tipografia } from '@/constants/tema';
import { registrarVisita } from '@/services/visitas';

export default function NuevaVisita() {
  const { pacienteId, nombre } = useLocalSearchParams<{ pacienteId: string; nombre: string }>();
  const [predio, setPredio] = useState('');
  const [motivo, setMotivo] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);
  const valido = predio.trim() !== '' && motivo.trim() !== '';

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
      router.back();
    } catch {
      Alert.alert('No se pudo guardar', 'Revisa tu conexión.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Registrar visita' }} />
      <Text style={styles.paciente}>Paciente: {nombre}</Text>
      <Text style={styles.etiqueta}>Predio *</Text>
      <TextInput
        style={styles.campo}
        value={predio}
        onChangeText={setPredio}
        placeholder="Ej: Fundo Los Aromos, Castro"
        accessibilityLabel="Predio"
      />
      <Text style={styles.etiqueta}>Motivo *</Text>
      <TextInput
        style={styles.campo}
        value={motivo}
        onChangeText={setMotivo}
        placeholder="Ej: Control, vacunación"
        accessibilityLabel="Motivo"
      />
      <Text style={styles.etiqueta}>Observaciones</Text>
      <TextInput
        style={[styles.campo, styles.multilinea]}
        value={observaciones}
        onChangeText={setObservaciones}
        multiline
        accessibilityLabel="Observaciones"
      />
      <Boton
        titulo="Guardar visita"
        onPress={guardar}
        deshabilitado={!valido}
        cargando={guardando}
        vibracion="exito"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexGrow: 1,
    padding: Espacio.l,
    gap: Espacio.s,
    backgroundColor: Colores.fondo,
  },
  paciente: { ...Tipografia.subtitulo, color: Colores.primario, marginBottom: Espacio.s },
  etiqueta: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  campo: {
    ...Tipografia.cuerpo,
    minHeight: TAMANO_TACTIL,
    backgroundColor: Colores.tarjeta,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: Radio.m,
    paddingHorizontal: Espacio.m,
    color: Colores.texto,
    marginBottom: Espacio.s,
  },
  multilinea: { minHeight: 96, paddingTop: Espacio.s, textAlignVertical: 'top' },
});
