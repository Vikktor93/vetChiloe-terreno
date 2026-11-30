import Boton from '@/components/Boton';
import { Colors, Spacing } from '@/constants/tema';
import { registrarVisita } from '@/services/visitas';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

export default function NuevaVisita() {
  const { pacienteId, nombre } = useLocalSearchParams<{ pacienteId: string; nombre: string }>();
  const [predio, setPredio] = useState('');
  const [motivo, setMotivo] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);

  const id = Number(pacienteId);
  const pacienteValido = Number.isInteger(id) && id > 0 && Boolean(nombre);
  const valido = pacienteValido && predio.trim() !== '' && motivo.trim() !== '';

  async function guardar() {
    if (!valido || guardando) return;
    setGuardando(true);
    try {
      await registrarVisita({
        pacienteId: id,
        pacienteNombre: nombre,
        predio: predio.trim(),
        motivo: motivo.trim(),
        observaciones: observaciones.trim(),
      });
      router.back();
    } catch (causa) {
      Alert.alert('No se pudo guardar', causa instanceof Error ? causa.message : 'Revisa tu conexión.');
    } finally {
      setGuardando(false);
    }
  }

  if (!pacienteValido) {
    return (
      <ScrollView contentContainerStyle={styles.contenedor}>
        <Text style={styles.textoError}>Abre este formulario desde la ficha de un paciente.</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.contenedor}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Text style={styles.paciente}>Paciente: {nombre}</Text>

      <Text style={styles.etiqueta}>Predio *</Text>
      <TextInput
        style={styles.campo}
        value={predio}
        onChangeText={setPredio}
        placeholder="Ej: Fundo Los Alerces, Castro"
        placeholderTextColor={Colors.textSecondary}
        accessibilityLabel="Predio, obligatorio"
        maxLength={120}
        returnKeyType="next"
        editable={!guardando}
      />

      <Text style={styles.etiqueta}>Motivo *</Text>
      <TextInput
        style={styles.campo}
        value={motivo}
        onChangeText={setMotivo}
        placeholder="Ej: Control de vacunas"
        placeholderTextColor={Colors.textSecondary}
        accessibilityLabel="Motivo, obligatorio"
        maxLength={200}
        editable={!guardando}
      />

      <Text style={styles.etiqueta}>Observaciones</Text>
      <TextInput
        style={[styles.campo, styles.campoMultilinea]}
        value={observaciones}
        onChangeText={setObservaciones}
        placeholder="Opcional"
        placeholderTextColor={Colors.textSecondary}
        accessibilityLabel="Observaciones, opcional"
        maxLength={1000}
        multiline
        textAlignVertical="top"
        editable={!guardando}
      />

      <Text style={styles.ayuda}>* Campos obligatorios</Text>

      <Boton onPress={guardar} deshabilitado={!valido || guardando} cargando={guardando}>
        Guardar visita
      </Boton>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: Spacing.md, gap: Spacing.sm, backgroundColor: Colors.background },
  paciente: { color: Colors.text, fontSize: 18, fontWeight: '700', marginBottom: Spacing.sm },
  etiqueta: { color: Colors.text, fontSize: 15, fontWeight: '600', marginTop: Spacing.sm },
  campo: {
    minHeight: 48,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    color: Colors.text,
    fontSize: 16,
  },
  campoMultilinea: { minHeight: 110 },
  ayuda: { color: Colors.textSecondary, fontSize: 13, marginVertical: Spacing.sm },
  textoError: { color: Colors.danger, fontSize: 16, textAlign: 'center' },
});
