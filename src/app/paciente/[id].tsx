import Boton from "@/components/Boton";
import FotoPaciente from "@/components/FotoPaciente";
import { Colores, Espacio, Radio, Tamano, Tipografia } from "@/constants/tema";
import { Paciente } from "@/data/pacientesMock";
import { obtenerPaciente } from "@/services/api";
import { escucharVisitasDePaciente, Visita } from "@/services/visitas";
import * as Haptics from "expo-haptics";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function FichaPaciente() {
  const insets = useSafeAreaInsets(); // antes de cualquier return
  const {id} = useLocalSearchParams<{id: string}>();
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // si el usuario sale antes de que responda, no se actualiza el estado
    let activo = true;
    obtenerPaciente(id)
      .then((p) => activo && setPaciente(p))
      .catch((e) => activo && setError(e.message));
    return () => {
      activo = false;
    };
  }, [id]);

  // reto opcional: historial de visitas solo de este paciente
  const [visitas, setVisitas] = useState<Visita[]>([]);
  useEffect(() => escucharVisitasDePaciente(Number(id), setVisitas), [id]);

  if (error) {
    return (
      <Text style={styles.vacio}>
        No se pudo cargar la ficha. Revisa tu conexión.
      </Text>
    );
  }
  if (!paciente) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={Colores.primarioOscuro} />
      </View>
    );
  }

  return (
    <View style={styles.pantalla}>
      <Stack.Screen options={{title: paciente.nombre}} />
      <ScrollView contentContainerStyle={styles.contenedor}>
        <FotoPaciente paciente={paciente} style={styles.foto} />
        <Text style={styles.nombre}>{paciente.nombre}</Text>
        <View
          style={styles.diagnostico}
          accessible
          accessibilityLabel={`Diagnóstico: ${paciente.diagnostico}`}
        >
          <Text style={styles.diagnosticoEtiqueta}>Diagnóstico</Text>
          <Text style={styles.diagnosticoTexto}>{paciente.diagnostico}</Text>
        </View>
        {[
          ["Especie", paciente.especie],
          ["Edad", `${paciente.edad} años`],
          ["N° de atención", paciente.numero_atencion],
        ].map(([etiqueta, valor]) => (
          <View key={etiqueta} style={styles.fila}>
            <Text style={styles.etiqueta}>{etiqueta}</Text>
            <Text style={styles.valor}>{valor}</Text>
          </View>
        ))}

        <Text style={styles.seccion} accessibilityRole="header">
          Visitas en terreno
        </Text>
        {visitas.length === 0 ? (
          <Text style={styles.sinVisitas}>Este paciente aún no tiene visitas.</Text>
        ) : (
          visitas.map((v) => (
            <View key={v.id} style={styles.visita}>
              <Text style={styles.valor}>{v.motivo}</Text>
              <Text style={styles.etiqueta}>{v.predio}</Text>
              <Text style={styles.etiqueta}>
                {v.fecha?.toLocaleString("es-CL") ?? "Guardando..."}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* accion principal fija abajo, en la zona del pulgar */}
      <View
        style={[styles.acciones, {paddingBottom: insets.bottom + Espacio.m}]}
      >
        <Boton
          titulo="Registrar visita"
          onPress={() => {
            // vibracion breve para confirmar el toque
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push({
              pathname: "/visita/nueva",
              params: {pacienteId: paciente.id, nombre: paciente.nombre},
            });
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {flex: 1, backgroundColor: Colores.fondo},
  centro: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colores.fondo,
  },
  contenedor: {padding: Espacio.l, gap: Espacio.m},
  foto: {width: "100%", height: Tamano.fotoFicha, borderRadius: Radio.l},
  nombre: {...Tipografia.titulo, color: Colores.primarioOscuro},
  // el diagnostico va destacado en naranja, es lo primero que se mira
  diagnostico: {
    backgroundColor: Colores.acento,
    padding: Espacio.m,
    borderRadius: Radio.m,
    gap: Espacio.xs,
  },
  diagnosticoEtiqueta: {...Tipografia.etiqueta, color: Colores.acentoOscuro},
  diagnosticoTexto: {...Tipografia.subtitulo, color: Colores.acentoOscuro},
  fila: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: Colores.tarjeta,
    padding: Espacio.m,
    borderRadius: Radio.m,
    borderWidth: 1,
    borderColor: Colores.borde,
  },
  etiqueta: {...Tipografia.cuerpo, color: Colores.textoSecundario},
  valor: {...Tipografia.cuerpo, fontWeight: "600", color: Colores.texto},
  seccion: {
    ...Tipografia.subtitulo,
    color: Colores.primarioOscuro,
    marginTop: Espacio.s,
  },
  sinVisitas: {...Tipografia.cuerpo, color: Colores.textoSecundario},
  visita: {
    backgroundColor: Colores.tarjeta,
    padding: Espacio.m,
    borderRadius: Radio.m,
    borderWidth: 1,
    borderColor: Colores.borde,
    gap: Espacio.xs,
  },
  acciones: {
    padding: Espacio.m,
    backgroundColor: Colores.tarjeta,
    borderTopWidth: 1,
    borderColor: Colores.borde,
  },
  vacio: {
    ...Tipografia.cuerpo,
    flex: 1,
    padding: Espacio.l,
    textAlign: "center",
    color: Colores.texto,
    backgroundColor: Colores.fondo,
  },
});
