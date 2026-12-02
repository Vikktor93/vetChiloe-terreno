import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { registrarVisita } from '@/services/visitas';
import Boton from '@/components/Boton';
import { Colores, Espacio, Tipografia } from '@/constants/tema';

export default function NuevaVisita() {
  const router = useRouter();
  const { pacienteId, nombre } = useLocalSearchParams<{
    pacienteId: string;
    nombre: string;
  }>();

  const [predio, setPredio] = useState('');
  const [motivo, setMotivo] = useState('');
  const [guardando, setGuardando] = useState(false);

  const formularioValido =
    predio.trim().length > 0 && motivo.trim().length > 0 && !guardando;

  const handleGuardar = async () => {
    if (!formularioValido) return;

    try {
      setGuardando(true);
      await registrarVisita({
        pacienteId: String(pacienteId ?? ''),
        nombre: String(nombre ?? 'Paciente'),
        predio: predio.trim(),
        motivo: motivo.trim(),
      });
      router.back();
    } catch {
      Alert.alert(
        'Error al guardar',
        'No se pudo registrar la visita. Revisa tu conexión e inténtalo de nuevo.'
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.contenedor}>
        <View style={styles.tarjetaPaciente}>
          <Text style={styles.etiqueta}>Paciente</Text>
          <Text style={styles.nombrePaciente}>{nombre ?? 'Sin nombre'}</Text>
        </View>

        <Text style={styles.label}>Predio *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Fundo Los Aromos"
          placeholderTextColor={Colores.textoSecundario}
          value={predio}
          onChangeText={setPredio}
        />

        <Text style={styles.label}>Motivo *</Text>
        <TextInput
          style={[styles.input, styles.inputMultilinea]}
          placeholder="Ej. Control sanitario y vacunación"
          placeholderTextColor={Colores.textoSecundario}
          value={motivo}
          onChangeText={setMotivo}
          multiline
        />

        <View style={styles.botonContenedor}>
          <Boton
            titulo={guardando ? 'Guardando...' : 'Guardar visita'}
            onPress={handleGuardar}
            deshabilitado={!formularioValido}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },
  contenedor: {
    padding: Espacio.m,
  },
  tarjetaPaciente: {
    backgroundColor: Colores.tarjeta,
    padding: Espacio.m,
    borderRadius: 12,
    marginBottom: Espacio.l,
    borderWidth: 1,
    borderColor: Colores.borde,
  },
  etiqueta: {
    fontSize: 13,
    color: Colores.textoSecundario,
    marginBottom: 4,
  },
  nombrePaciente: {
    ...Tipografia.subtitulo,
    color: Colores.texto,
  },
  label: {
    ...Tipografia.cuerpo,
    fontWeight: '600',
    color: Colores.texto,
    marginBottom: Espacio.xs,
  },
  input: {
    backgroundColor: Colores.tarjeta,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    padding: Espacio.m,
    fontSize: 16,
    color: Colores.texto,
    marginBottom: Espacio.m,
  },
  inputMultilinea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  botonContenedor: {
    marginTop: Espacio.s,
  },
});