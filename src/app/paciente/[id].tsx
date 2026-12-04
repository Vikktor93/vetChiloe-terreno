import { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { obtenerPaciente } from '@/services/api';
import { Paciente } from '@/types/paciente';
import {
  Colores,
  Espaciado,
  Radios,
  Tamanos,
  Tipografia,
} from '@/constants/tema';
import Boton from '@/components/Boton';

export default function FichaPaciente() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    setError(null);
    setPaciente(null);

    obtenerPaciente(id)
      .then((p) => {
        if (activo) setPaciente(p);
      })
      .catch((e) => {
        if (activo) {
          setError(e instanceof Error ? e.message : 'Error al cargar paciente');
        }
      });

    return () => {
      activo = false;
    };
  }, [id]);

  if (error) {
    return (
      <View style={styles.centro}>
        <Text style={styles.vacio}>{error}</Text>
      </View>
    );
  }

  if (!paciente) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={Colores.primario} />
      </View>
    );
  }

  return (
    <View style={styles.pantalla}>
      <Stack.Screen options={{ title: paciente.nombre }} />

      <ScrollView contentContainerStyle={styles.contenedor}>
        <Image
          source={{ uri: paciente.foto }}
          style={styles.foto}
          accessibilityLabel={`Foto de ${paciente.nombre}`}
        />
        <Text style={styles.nombre}>{paciente.nombre}</Text>

        {[
          ['Especie', paciente.especie],
          ['Edad', `${paciente.edad} años`],
          ['N° de atención', String(paciente.numero_atencion)],
          ['Diagnóstico', paciente.diagnostico],
        ].map(([etiqueta, valor]) => (
          <View key={etiqueta} style={styles.fila}>
            <Text style={styles.etiqueta}>{etiqueta}</Text>
            <Text style={styles.valor}>{valor}</Text>
          </View>
        ))}
      </ScrollView>

      <View
        style={[
          styles.zonaPulgar,
          { paddingBottom: Math.max(insets.bottom, Espaciado.lg) + Espaciado.md },
        ]}
      >
        <Boton
          titulo="Registrar visita"
          icono="clipboard-outline"
          onPress={() =>
            router.push({
              pathname: '/visita/nueva',
              params: {
                pacienteId: String(paciente.id),
                nombre: paciente.nombre,
              },
            })
          }
          accessibilityLabel={`Registrar visita para ${paciente.nombre}`}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colores.fondo,
    padding: Espaciado.xl,
  },
  contenedor: {
    flexGrow: 1,
    padding: Espaciado.xl,
    paddingBottom: Espaciado.xxxl,
    gap: Espaciado.md,
  },
  foto: {
    width: '100%',
    height: Tamanos.fotoFicha,
    borderRadius: Radios.lg,
  },
  nombre: {
    fontSize: Tipografia.destacado,
    fontWeight: 'bold',
    color: Colores.primario,
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Espaciado.md,
    backgroundColor: Colores.tarjeta,
    padding: Espaciado.tarjeta,
    borderRadius: Radios.md,
    borderWidth: 1,
    borderColor: Colores.borde,
  },
  etiqueta: {
    fontSize: Tipografia.cuerpo,
    color: Colores.textoSecundario,
  },
  valor: {
    flex: 1,
    textAlign: 'right',
    fontSize: Tipografia.cuerpo,
    fontWeight: '600',
    color: Colores.texto,
  },
  vacio: {
    padding: Espaciado.xl,
    textAlign: 'center',
    fontSize: Tipografia.cuerpo,
    color: Colores.alerta,
  },
  zonaPulgar: {
    paddingHorizontal: Espaciado.xl,
    paddingTop: Espaciado.tarjeta,
    backgroundColor: Colores.tarjeta,
    borderTopWidth: 1,
    borderTopColor: Colores.borde,
  },
});