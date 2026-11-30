import { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Aparecer from '@/components/Aparecer';
import MensajeEstado from '@/components/MensajeEstado';
import TarjetaVisita from '@/components/TarjetaVisita';
import { ListaEsqueleto } from '@/components/Esqueleto';
import { useVisitas } from '@/hooks/useVisitas';
import { Colores, Curvas, Encabezado, Espacio, Movimiento, Radio, Tipografia } from '@/constants/tema';

/** Punto que "late": indica que la lista se actualiza sola (tiempo real). */
function PuntoEnVivo() {
  const reducir = useReducedMotion();
  const pulso = useSharedValue(0);
  useEffect(() => {
    if (reducir) return;
    pulso.set(withRepeat(withTiming(1, { duration: Movimiento.pulso * 1.4, easing: Curvas.respiracion }), -1, true));
    return () => cancelAnimation(pulso);
  }, [reducir, pulso]);
  const estiloHalo = useAnimatedStyle(() => ({
    opacity: 0.5 - pulso.value * 0.5,
    transform: [{ scale: 1 + pulso.value * 1.2 }],
  }));
  return (
    <View style={styles.puntoMarco}>
      <Animated.View style={[styles.puntoHalo, estiloHalo]} />
      <View style={styles.punto} />
    </View>
  );
}

export default function VisitasScreen() {
  const insets = useSafeAreaInsets();
  const { visitas, cargando, error } = useVisitas();

  const cabecera = (
    <View style={styles.cabecera}>
      <Text style={styles.titulo} accessibilityRole="header">
        Visitas
      </Text>
      <View style={styles.subtituloFila}>
        {!error && !cargando && <PuntoEnVivo />}
        <Text style={styles.subtitulo}>
          {cargando
            ? 'Conectando con Firestore...'
            : error
              ? 'Historial no disponible'
              : `En tiempo real · ${visitas.length} ${visitas.length === 1 ? 'visita' : 'visitas'}`}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.pantalla, { paddingTop: insets.top }]}>
      {cargando ? (
        <View style={styles.contenido}>
          {cabecera}
          <ListaEsqueleto cantidad={4} />
        </View>
      ) : error ? (
        <View style={styles.contenido}>
          {cabecera}
          <MensajeEstado
            tipo={error.tipo}
            titulo={error.titulo}
            mensaje={error.mensaje}
            detalle={error.detalle}
          />
        </View>
      ) : (
        <FlatList
          data={visitas}
          keyExtractor={(v) => v.id}
          ListHeaderComponent={cabecera}
          renderItem={({ item, index }) => (
            <Aparecer orden={index}>
              <TarjetaVisita visita={item} />
            </Aparecer>
          )}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={
            <MensajeEstado
              tipo="vacio"
              titulo="Aún no hay visitas"
              mensaje="Abre la ficha de un paciente y toca «Registrar visita». Aparecerá aquí al instante."
              accion={{ titulo: 'Ir a pacientes', onPress: () => router.navigate('/') }}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo },
  contenido: { flex: 1, paddingHorizontal: Espacio.m, gap: Espacio.m },
  lista: { paddingHorizontal: Espacio.m, paddingBottom: Espacio.xl, gap: Espacio.m, flexGrow: 1 },
  cabecera: { gap: Espacio.xs, paddingTop: Espacio.m, paddingBottom: Espacio.s },
  titulo: { fontSize: Encabezado.tituloGrande, fontWeight: '800', color: Colores.texto, letterSpacing: -0.5 },
  subtituloFila: { flexDirection: 'row', alignItems: 'center', gap: Espacio.s },
  subtitulo: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  puntoMarco: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
  puntoHalo: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: Radio.completo,
    backgroundColor: Colores.enVivo,
  },
  punto: { width: 8, height: 8, borderRadius: Radio.completo, backgroundColor: Colores.enVivo },
});
