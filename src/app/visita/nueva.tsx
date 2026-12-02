import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  type TextInputProps,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Aparecer from '@/components/Aparecer';
import Boton from '@/components/Boton';
import Presionable from '@/components/Presionable';
import { registrarVisita } from '@/services/visitas';
import { describirError } from '@/services/errores';
import { vibrar } from '@/utils/vibrar';
import {
  Colores,
  Curvas,
  Espacio,
  Movimiento,
  Radio,
  Tipografia,
  TAMANO_TACTIL,
} from '@/constants/tema';

// Límites iguales a los de firestore.rules: la app avisa antes de que la base rechace.
const LIMITES = { predio: 120, motivo: 120, observaciones: 500 };

// Motivos frecuentes en terreno: un toque en vez de escribir con guantes.
const MOTIVOS_RAPIDOS = ['Control', 'Vacunación', 'Desparasitación', 'Herida', 'Parto', 'Cojera'];

type CampoProps = TextInputProps & {
  etiqueta: string;
  obligatorio?: boolean;
  error?: string | null;
  maximo: number;
  icono: keyof typeof Ionicons.glyphMap;
};

/** Campo de texto con etiqueta, contador y borde que se ilumina al escribir. */
function Campo({ etiqueta, obligatorio, error, maximo, icono, value = '', ...resto }: CampoProps) {
  const enfoque = useSharedValue(0);
  const estiloCaja = useAnimatedStyle(() => ({
    borderColor: error
      ? Colores.alerta
      : interpolateColor(enfoque.value, [0, 1], [Colores.borde, Colores.acento]),
  }));
  const animar = (v: number) =>
    enfoque.set(withTiming(v, { duration: Movimiento.hover, easing: Curvas.salida }));

  return (
    <View style={styles.campo}>
      <View style={styles.filaEtiqueta}>
        <Text style={styles.etiqueta}>
          {etiqueta}
          {obligatorio && <Text style={styles.obligatorio}> *</Text>}
        </Text>
        <Text style={[styles.contador, value.length > maximo && styles.contadorExcedido]}>
          {value.length}/{maximo}
        </Text>
      </View>
      <Animated.View style={[styles.caja, resto.multiline && styles.cajaMultilinea, estiloCaja]}>
        <Ionicons
          name={icono}
          size={20}
          color={Colores.textoSecundario}
          style={resto.multiline ? styles.iconoArriba : undefined}
        />
        <TextInput
          {...resto}
          value={value}
          onFocus={(e) => {
            animar(1);
            resto.onFocus?.(e);
          }}
          onBlur={(e) => {
            animar(0);
            resto.onBlur?.(e);
          }}
          placeholderTextColor={Colores.textoSecundario}
          accessibilityLabel={`${etiqueta}${obligatorio ? ', obligatorio' : ''}`}
          accessibilityHint={error ?? undefined}
          style={[styles.input, resto.multiline && styles.inputMultilinea]}
        />
      </Animated.View>
      {error ? (
        <Aparecer desde={-4}>
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        </Aparecer>
      ) : null}
    </View>
  );
}

function validar(texto: string, nombre: string, maximo: number): string | null {
  if (texto.trim() === '') return `Escribe el ${nombre}.`;
  if (texto.trim().length > maximo) return `Máximo ${maximo} caracteres.`;
  return null;
}

export default function NuevaVisitaScreen() {
  const insets = useSafeAreaInsets();
  const { pacienteId, nombre } = useLocalSearchParams<{ pacienteId: string; nombre: string }>();

  const [predio, setPredio] = useState('');
  const [motivo, setMotivo] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);
  // Los errores se muestran recién cuando el usuario sale del campo (no al primer toque).
  const [tocados, setTocados] = useState({ predio: false, motivo: false });

  const errorPredio = validar(predio, 'predio', LIMITES.predio);
  const errorMotivo = validar(motivo, 'motivo', LIMITES.motivo);
  const errorObs = observaciones.trim().length > LIMITES.observaciones ? `Máximo ${LIMITES.observaciones} caracteres.` : null;
  const valido = !errorPredio && !errorMotivo && !errorObs && Boolean(pacienteId);

  async function guardar() {
    if (!valido) {
      setTocados({ predio: true, motivo: true });
      vibrar.error();
      return;
    }
    setGuardando(true);
    try {
      await registrarVisita({
        pacienteId: Number(pacienteId),
        pacienteNombre: nombre ?? '',
        predio,
        motivo,
        observaciones,
      });
      vibrar.exito();
      router.back();
    } catch (e) {
      const error = describirError(e);
      vibrar.error();
      Alert.alert(`No se pudo guardar · ${error.titulo}`, error.mensaje);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Aparecer orden={0} style={styles.paciente}>
          <View style={styles.pacienteIcono}>
            <Ionicons name="paw" size={20} color={Colores.acento} />
          </View>
          <View style={styles.pacienteTexto}>
            <Text style={styles.pacienteEtiqueta}>Paciente</Text>
            <Text style={styles.pacienteNombre}>{nombre}</Text>
          </View>
        </Aparecer>

        <Aparecer orden={1}>
          <Campo
            etiqueta="Predio"
            obligatorio
            icono="location-outline"
            placeholder="Ej: Fundo Los Aromos, Dalcahue"
            value={predio}
            onChangeText={setPredio}
            onBlur={() => setTocados((t) => ({ ...t, predio: true }))}
            error={tocados.predio ? errorPredio : null}
            maximo={LIMITES.predio}
            returnKeyType="next"
            autoCapitalize="words"
          />
        </Aparecer>

        <Aparecer orden={2}>
          <Campo
            etiqueta="Motivo"
            obligatorio
            icono="medkit-outline"
            placeholder="Ej: Vacunación"
            value={motivo}
            onChangeText={setMotivo}
            onBlur={() => setTocados((t) => ({ ...t, motivo: true }))}
            error={tocados.motivo ? errorMotivo : null}
            maximo={LIMITES.motivo}
            autoCapitalize="sentences"
          />
          <View style={styles.rapidos}>
            {MOTIVOS_RAPIDOS.map((m) => {
              const activo = motivo.trim() === m;
              return (
                <Presionable
                  key={m}
                  onPress={() => {
                    setMotivo(m);
                    setTocados((t) => ({ ...t, motivo: true }));
                  }}
                  hitSlop={4}
                  fondo={{
                    normal: activo ? Colores.primario : Colores.tarjeta,
                    activo: activo ? Colores.primarioActivo : Colores.tarjetaActiva,
                  }}
                  borde={{ normal: activo ? Colores.primario : Colores.borde, activo: Colores.acento }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: activo }}
                  accessibilityLabel={`Motivo: ${m}`}
                  style={styles.chip}>
                  <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>{m}</Text>
                </Presionable>
              );
            })}
          </View>
        </Aparecer>

        <Aparecer orden={3}>
          <Campo
            etiqueta="Observaciones"
            icono="document-text-outline"
            placeholder="Opcional: indicaciones, tratamiento, próximo control..."
            value={observaciones}
            onChangeText={setObservaciones}
            error={errorObs}
            maximo={LIMITES.observaciones}
            multiline
            textAlignVertical="top"
          />
        </Aparecer>

        <Text style={styles.nota}>
          <Text style={styles.obligatorio}>*</Text> Campos obligatorios. La fecha y hora se guardan
          automáticamente.
        </Text>
      </ScrollView>

      {/* Acción principal abajo, en la zona del pulgar */}
      <View style={[styles.acciones, { paddingBottom: insets.bottom + Espacio.m }]}>
        <Boton
          titulo="Guardar visita"
          onPress={guardar}
          deshabilitado={!valido}
          cargando={guardando}
          accessibilityHint="Guarda la visita en el historial"
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo },
  contenido: { padding: Espacio.m, gap: Espacio.l },
  paciente: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacio.m,
    padding: Espacio.m,
    borderRadius: Radio.l,
    borderWidth: 1,
    borderColor: Colores.borde,
    backgroundColor: Colores.tarjeta,
  },
  pacienteIcono: {
    width: 40,
    height: 40,
    borderRadius: Radio.completo,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colores.acentoSuave,
  },
  pacienteTexto: { flex: 1 },
  pacienteEtiqueta: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  pacienteNombre: { ...Tipografia.subtitulo, color: Colores.texto },

  campo: { gap: Espacio.s },
  filaEtiqueta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  etiqueta: { ...Tipografia.etiqueta, fontWeight: '700', color: Colores.texto },
  obligatorio: { color: Colores.acento },
  contador: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  contadorExcedido: { color: Colores.alerta },
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacio.s,
    minHeight: TAMANO_TACTIL,
    paddingHorizontal: Espacio.m,
    borderRadius: Radio.m,
    borderWidth: 1,
    backgroundColor: Colores.tarjeta,
  },
  cajaMultilinea: { alignItems: 'flex-start', paddingVertical: Espacio.s },
  iconoArriba: { marginTop: Espacio.s },
  input: { ...Tipografia.cuerpo, flex: 1, minHeight: TAMANO_TACTIL, color: Colores.texto, outlineWidth: 0 },
  inputMultilinea: { minHeight: 110, paddingTop: Espacio.s },
  error: { ...Tipografia.etiqueta, color: Colores.alerta },

  rapidos: { flexDirection: 'row', flexWrap: 'wrap', gap: Espacio.s, marginTop: Espacio.s },
  chip: {
    minHeight: 40,
    paddingHorizontal: Espacio.m,
    borderRadius: Radio.completo,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipTexto: { ...Tipografia.etiqueta, fontWeight: '600', color: Colores.textoSecundario },
  chipTextoActivo: { color: Colores.textoSobrePrimario },

  nota: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  acciones: {
    padding: Espacio.m,
    backgroundColor: Colores.tarjeta,
    borderTopWidth: 1,
    borderColor: Colores.borde,
  },
});
