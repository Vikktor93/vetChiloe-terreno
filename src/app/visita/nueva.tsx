import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Boton from '@/components/Boton';
import {
    Colores,
    Espacio,
    Radio,
    TamañoTexto,
} from '@/constants/tema';
import { registrarVisita } from '@/services/visitas';

export default function NuevaVisita() {
  const insets = useSafeAreaInsets();

  const { pacienteId, nombre } = useLocalSearchParams<{
    pacienteId: string;
    nombre: string;
  }>();

  const [predio, setPredio] = useState('');
  const [motivo, setMotivo] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    const idNumerico = Number(pacienteId);

    if (
      !Number.isInteger(idNumerico) ||
      idNumerico <= 0 ||
      !nombre?.trim()
    ) {
      Alert.alert(
        'Datos incompletos',
        'No se pudo identificar al paciente. Vuelve a su ficha e inténtalo nuevamente.'
      );
      return;
    }

    if (!predio.trim() || !motivo.trim()) {
      Alert.alert(
        'Campos obligatorios',
        'Debes ingresar el predio y el motivo de la visita.'
      );
      return;
    }

    setGuardando(true);

    try {
      await registrarVisita({
        pacienteId: idNumerico,
        pacienteNombre: nombre.trim(),
        predio: predio.trim(),
        motivo: motivo.trim(),
        observaciones: observaciones.trim(),
      });

      Alert.alert(
        'Visita registrada',
        'La visita se guardó correctamente.',
        [
          {
            text: 'Aceptar',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Error al registrar',
        error instanceof Error
          ? error.message
          : 'No se pudo guardar la visita. Inténtalo nuevamente.'
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen
        options={{
          title: 'Registrar visita',
          headerBackTitle: 'Volver',
        }}
      />

      <ScrollView
        contentContainerStyle={[
          styles.contenedor,
          { paddingBottom: insets.bottom + Espacio.l },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.encabezado}>
          <Text style={styles.titulo}>Nueva visita</Text>
          <Text style={styles.subtitulo}>
            Completa los datos de la visita al predio.
          </Text>
        </View>

        <View style={styles.tarjetaPaciente}>
          <Text style={styles.etiqueta}>Paciente</Text>
          <Text style={styles.nombrePaciente}>
            {nombre || 'Paciente no identificado'}
          </Text>
          <Text style={styles.identificador}>
            ID: {pacienteId || 'No disponible'}
          </Text>
        </View>

        <View style={styles.campo}>
          <Text style={styles.etiqueta}>
            Predio <Text style={styles.obligatorio}>*</Text>
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Ej. Fundo Los Aromos"
            placeholderTextColor={Colores.textoSecundario}
            value={predio}
            onChangeText={setPredio}
            editable={!guardando}
            maxLength={120}
          />
        </View>

        <View style={styles.campo}>
          <Text style={styles.etiqueta}>
            Motivo de la visita <Text style={styles.obligatorio}>*</Text>
          </Text>

          <TextInput
            style={[styles.input, styles.inputMultilinea]}
            placeholder="Describe el motivo de la visita..."
            placeholderTextColor={Colores.textoSecundario}
            value={motivo}
            onChangeText={setMotivo}
            multiline
            textAlignVertical="top"
            editable={!guardando}
            maxLength={500}
          />
        </View>

        <View style={styles.campo}>
          <Text style={styles.etiqueta}>
            Observaciones
          </Text>

          <TextInput
            style={[styles.input, styles.inputMultilinea]}
            placeholder="Información adicional (opcional)"
            placeholderTextColor={Colores.textoSecundario}
            value={observaciones}
            onChangeText={setObservaciones}
            multiline
            textAlignVertical="top"
            editable={!guardando}
            maxLength={1000}
          />
        </View>

        <Text style={styles.ayuda}>
          * Los campos marcados son obligatorios.
        </Text>

        <Boton
          titulo="Guardar visita"
          onPress={guardar}
          cargando={guardando}
          deshabilitado={
            !predio.trim() || !motivo.trim()
          }
          estilo={styles.botonGuardar}
        />

        <Boton
          titulo="Cancelar"
          variante="secundario"
          onPress={() => router.back()}
          deshabilitado={guardando}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },

  contenedor: {
    padding: Espacio.m,
    gap: Espacio.l,
  },

  encabezado: {
    gap: Espacio.xs,
  },

  titulo: {
    fontSize: TamañoTexto.tituloGrande,
    fontWeight: 'bold',
    color: Colores.primario,
  },

  subtitulo: {
    fontSize: TamañoTexto.cuerpo,
    color: Colores.textoSecundario,
  },

  tarjetaPaciente: {
    backgroundColor: Colores.tarjeta,
    borderRadius: Radio.medio,
    borderWidth: 1,
    borderColor: Colores.borde,
    padding: Espacio.m,
    gap: Espacio.xs,
  },

  etiqueta: {
    fontSize: TamañoTexto.cuerpo,
    fontWeight: '600',
    color: Colores.texto,
  },

  nombrePaciente: {
    fontSize: TamañoTexto.subtitulo,
    fontWeight: 'bold',
    color: Colores.primario,
  },

  identificador: {
    fontSize: TamañoTexto.pequeño,
    color: Colores.textoSecundario,
  },

  obligatorio: {
    color: Colores.alerta,
  },

  campo: {
    gap: Espacio.s,
  },

  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: Radio.medio,
    backgroundColor: Colores.tarjeta,
    paddingHorizontal: Espacio.m,
    paddingVertical: Espacio.s,
    fontSize: TamañoTexto.cuerpo,
    color: Colores.texto,
  },

  inputMultilinea: {
    minHeight: 110,
    paddingTop: Espacio.m,
  },

  ayuda: {
    fontSize: TamañoTexto.pequeño,
    color: Colores.textoSecundario,
  },

  botonGuardar: {
    marginTop: Espacio.s,
  },
});
