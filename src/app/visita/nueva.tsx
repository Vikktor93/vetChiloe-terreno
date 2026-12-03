import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import Boton from '../../components/Boton';
import { Colores, Espaciado, Tipografia } from '../../constants/tema';
import { registrarVisita } from '../../services/visitas';

export default function NuevaVisita() {
  const router = useRouter();
  const { pacienteId, nombre } = useLocalSearchParams<{
    pacienteId: string;
    nombre: string;
  }>();

  const [predio, setPredio] = useState('');
  const [motivo, setMotivo] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);

  const valido = predio.trim() !== '' && motivo.trim() !== '';

  async function guardar() {
    if (!valido || guardando) return;
    setGuardando(true);
    try {
      await registrarVisita({
        pacienteId: Number(pacienteId),
        pacienteNombre: nombre ?? 'Paciente',
        predio: predio.trim(),
        motivo: motivo.trim(),
        observaciones: observaciones.trim(),
      });
      router.back();
    } catch {
      Alert.alert('No se pudo guardar', 'Revisa tu conexión o los datos ingresados.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Registrar visita' }} />
      <ScrollView contentContainerStyle={styles.contenedor}>
        <View style={styles.cabecera}>
          <Text style={styles.etiquetaPaciente}>Paciente seleccionado</Text>
          <Text style={styles.paciente}>{nombre}</Text>
        </View>

        <Text style={styles.etiqueta}>Predio / Sector *</Text>
        <TextInput
          style={styles.campo}
          placeholder="Ej: Fundo San José, Km 12"
          placeholderTextColor={Colores.textoSecundario}
          value={predio}
          onChangeText={setPredio}
        />

        <Text style={styles.etiqueta}>Motivo de la visita *</Text>
        <TextInput
          style={styles.campo}
          placeholder="Ej: Control sanitario, vacunación"
          placeholderTextColor={Colores.textoSecundario}
          value={motivo}
          onChangeText={setMotivo}
        />

        <Text style={styles.etiqueta}>Observaciones (opcional)</Text>
        <TextInput
          style={[styles.campo, styles.campoMultilinea]}
          placeholder="Notas adicionales en terreno..."
          placeholderTextColor={Colores.textoSecundario}
          value={observaciones}
          onChangeText={setObservaciones}
          multiline
          numberOfLines={3}
        />

        <View style={styles.botonContenedor}>
          <Boton
            titulo={guardando ? 'Guardando...' : 'Guardar visita'}
            onPress={guardar}
            deshabilitado={!valido || guardando}
          />
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    padding: Espaciado.lg,
    backgroundColor: Colores.fondo,
    flexGrow: 1,
  },
  cabecera: {
    backgroundColor: Colores.tarjeta,
    padding: Espaciado.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colores.borde,
    marginBottom: Espaciado.lg,
  },
  etiquetaPaciente: {
    fontSize: Tipografia.pequeno,
    color: Colores.textoSecundario,
  },
  paciente: {
    fontSize: Tipografia.subtitulo,
    fontWeight: '700',
    color: Colores.texto,
    marginTop: 2,
  },
  etiqueta: {
    fontSize: Tipografia.cuerpo,
    fontWeight: '600',
    color: Colores.texto,
    marginBottom: Espaciado.xs,
    marginTop: Espaciado.sm,
  },
  campo: {
    backgroundColor: Colores.tarjeta,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    padding: Espaciado.md,
    fontSize: Tipografia.cuerpo,
    color: Colores.texto,
  },
  campoMultilinea: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  botonContenedor: {
    marginTop: Espaciado.xl,
  },
});