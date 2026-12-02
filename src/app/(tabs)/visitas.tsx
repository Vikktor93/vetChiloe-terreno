import { Colores, Espacio, Radio } from '@/constants/tema';
import {
  escucharVisitas,
  type Visita as VisitaTipo,
} from '@/services/visitas';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

function formatearFecha(fecha: string | null) {
  if (!fecha) return 'Fecha no disponible';

  const fechaValida = new Date(fecha);

  if (Number.isNaN(fechaValida.getTime())) {
    return 'Fecha no disponible';
  }

  return fechaValida.toLocaleString('es-CL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function TarjetaVisita({ visita }: { visita: VisitaTipo }) {
  return (
    <View style={styles.tarjeta}>
      <View style={styles.tarjetaEncabezado}>
        <View style={styles.iconoPaciente}>
          <Ionicons
            name="paw"
            size={23}
            color={Colores.primario}
          />
        </View>

        <View style={styles.datosPaciente}>
          <Text style={styles.nombrePaciente}>
            {visita.pacienteNombre}
          </Text>
          <Text style={styles.fecha}>
            {formatearFecha(visita.fecha)}
          </Text>
        </View>
      </View>

      <View style={styles.divisor} />

      <View style={styles.dato}>
        <Ionicons name="location-outline" size={19} color={Colores.primario} />
        <View style={styles.datoTexto}>
          <Text style={styles.etiqueta}>Predio</Text>
          <Text style={styles.valor}>{visita.predio}</Text>
        </View>
      </View>

      <View style={styles.dato}>
        <Ionicons name="clipboard-outline" size={19} color={Colores.primario} />
        <View style={styles.datoTexto}>
          <Text style={styles.etiqueta}>Motivo de visita</Text>
          <Text style={styles.valor}>{visita.motivo}</Text>
        </View>
      </View>

      {visita.observaciones ? (
        <View style={styles.observaciones}>
          <Text style={styles.etiqueta}>Observaciones</Text>
          <Text style={styles.valor}>{visita.observaciones}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function Visitas() {
  const [visitas, setVisitas] = useState<VisitaTipo[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let cancelado = false;
    let detenerEscucha: (() => void) | undefined;

    escucharVisitas(setVisitas)
      .then((detener) => {
        if (cancelado) {
          detener();
        } else {
          detenerEscucha = detener;
        }

        setCargando(false);
      })
      .catch((error) => {
        console.error('Error al iniciar el historial:', error);
        setCargando(false);
      });

    return () => {
      cancelado = true;
      detenerEscucha?.();
    };
  }, []);

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <View>
          <Text style={styles.titulo}>Visitas a predios</Text>
          <Text style={styles.subtitulo}>
            Historial de visitas veterinarias
          </Text>
        </View>

        <Pressable
          style={styles.botonAgregar}
          onPress={() => router.push('/visita/nueva')}
          accessibilityRole="button"
        >
          <Ionicons name="add" size={23} color="#FFFFFF" />
          <Text style={styles.textoBoton}>Registrar</Text>
        </Pressable>
      </View>

      {cargando ? (
        <View style={styles.estado}>
          <ActivityIndicator size="large" color={Colores.primario} />
          <Text style={styles.textoEstado}>Cargando visitas...</Text>
        </View>
      ) : (
        <FlatList
          data={visitas}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TarjetaVisita visita={item} />}
          contentContainerStyle={
            visitas.length === 0
              ? styles.listaVacia
              : styles.lista
          }
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.estadoVacio}>
              <View style={styles.iconoVacio}>
                <Ionicons
                  name="map-outline"
                  size={48}
                  color={Colores.primario}
                />
              </View>

              <Text style={styles.tituloVacio}>
                Todavía no hay visitas
              </Text>

              <Text style={styles.textoVacio}>
                Cuando registres una visita a un predio,
                aparecerá aquí su información.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: Colores.fondo,
    padding: Espacio.m,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Espacio.l,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colores.texto,
  },
  subtitulo: {
    fontSize: 14,
    color: Colores.textoSecundario,
    marginTop: 4,
  },
  botonAgregar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colores.primario,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radio.medio,
    gap: 4,
  },
  textoBoton: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  lista: {
    paddingBottom: Espacio.xl,
    gap: Espacio.m,
  },
  listaVacia: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  tarjeta: {
    backgroundColor: Colores.tarjeta,
    borderRadius: Radio.grande,
    padding: Espacio.m,
    borderWidth: 1,
    borderColor: Colores.borde,
    gap: Espacio.m,
  },
  tarjetaEncabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacio.m,
  },
  iconoPaciente: {
    width: 46,
    height: 46,
    borderRadius: Radio.redondo,
    backgroundColor: Colores.fondo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  datosPaciente: {
    flex: 1,
  },
  nombrePaciente: {
    fontSize: 17,
    fontWeight: 'bold',
    color: Colores.texto,
  },
  fecha: {
    fontSize: 12,
    color: Colores.textoSecundario,
    marginTop: 4,
  },
  divisor: {
    height: 1,
    backgroundColor: Colores.borde,
  },
  dato: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Espacio.s,
  },
  datoTexto: {
    flex: 1,
  },
  etiqueta: {
    fontSize: 12,
    color: Colores.textoSecundario,
    marginBottom: 3,
  },
  valor: {
    fontSize: 15,
    color: Colores.texto,
    lineHeight: 21,
  },
  observaciones: {
    backgroundColor: Colores.fondo,
    borderRadius: Radio.pequeño,
    padding: Espacio.m,
  },
  estado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espacio.m,
  },
  textoEstado: {
    color: Colores.textoSecundario,
    fontSize: 15,
  },
  estadoVacio: {
    alignItems: 'center',
    paddingHorizontal: Espacio.l,
  },
  iconoVacio: {
    width: 88,
    height: 88,
    borderRadius: Radio.redondo,
    backgroundColor: '#EAE2F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Espacio.m,
  },
  tituloVacio: {
    fontSize: 19,
    fontWeight: 'bold',
    color: Colores.texto,
    marginBottom: Espacio.s,
  },
  textoVacio: {
    fontSize: 14,
    color: Colores.textoSecundario,
    textAlign: 'center',
    lineHeight: 21,
  },
});
