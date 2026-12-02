import { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CalendarDays, ChevronRight, MapPin } from "lucide-react-native";
import BotonRegistrarVisita from "../../../components/BotonRegistrarVisita";
import { escucharVisitas } from "../../../services/visitas";
import {
  colors,
  layout,
  radius,
  spacing,
  statusColors,
  typography,
} from "../../../constants/tema";

const filtros = [
  { estado: "Todas", etiqueta: "Todas" },
  { estado: "Pendiente", etiqueta: "Pendientes" },
  { estado: "En curso", etiqueta: "En curso" },
  { estado: "Realizada", etiqueta: "Realizadas" },
  { estado: "Cancelada", etiqueta: "Canceladas" },
];

const coloresEstado = {
  Pendiente: statusColors.pendiente,
  "En curso": statusColors.enCurso,
  Realizada: statusColors.realizada,
  Cancelada: statusColors.cancelada,
};

const coloresBadgeEstado = {
  ...coloresEstado,
  "En curso": { bg: colors.lima, fg: colors.verde },
};

function TarjetaVisita({ visita }) {
  const estado = coloresEstado[visita.estado] ?? statusColors.pendiente;
  const estadoBadge =
    coloresBadgeEstado[visita.estado] ?? statusColors.pendiente;
  const fechaVisita =
    visita.fechaVisita instanceof Date ? visita.fechaVisita : null;
  const hora =
    visita.hora ??
    (fechaVisita
      ? new Intl.DateTimeFormat("es-CL", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(fechaVisita)
      : "--:--");

  return (
    <View style={styles.tarjeta}>
      <View style={styles.horario}>
        <Text style={styles.hora}>{hora}</Text>
        <Text style={styles.duracion}>
          {fechaVisita
            ? new Intl.DateTimeFormat("es-CL", {
                day: "numeric",
                month: "short",
              }).format(fechaVisita)
            : visita.duracion}
        </Text>
      </View>
      <View style={[styles.indicadorEstado, { backgroundColor: estado.bg }]} />
      <View style={styles.detalleVisita}>
        <View style={styles.filaTitulo}>
          <Text numberOfLines={1} style={styles.nombrePaciente}>
            {visita.paciente}
          </Text>
          <View
            style={[
              styles.etiquetaEstado,
              { backgroundColor: estadoBadge.bg },
            ]}
          >
            <Text style={[styles.textoEstado, { color: estadoBadge.fg }]}>
              {visita.estado}
            </Text>
          </View>
        </View>
        <Text numberOfLines={1} style={styles.textoDetalle}>
          {[visita.especie, visita.motivo].filter(Boolean).join(" · ")}
        </Text>
        <View style={styles.filaDireccion}>
          <MapPin size={16} color={colors.carmesi} />
          <Text numberOfLines={1} style={styles.direccion}>
            {visita.direccion}
          </Text>
        </View>
      </View>
      <ChevronRight size={22} color={colors.petroleo} />
    </View>
  );
}

export default function Visitas() {
  const [visitas, setVisitas] = useState([]);
  const [errorVisitas, setErrorVisitas] = useState("");
  const [filtroActivo, setFiltroActivo] = useState("Todas");
  useEffect(() => {
    const dejarDeEscuchar = escucharVisitas(
      (nuevasVisitas) => {
        setVisitas(nuevasVisitas);
        setErrorVisitas("");
      },
      (error) => setErrorVisitas(error.message),
    );
    return dejarDeEscuchar;
  }, []);

  const visitasFiltradas =
    filtroActivo === "Todas"
      ? visitas
      : visitas.filter((visita) => visita.estado === filtroActivo);

  return (
    <SafeAreaView edges={["top"]} style={styles.contenedor}>
      <FlatList
        data={visitasFiltradas}
        keyExtractor={(visita) => visita.id}
        renderItem={({ item }) => <TarjetaVisita visita={item} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
        ItemSeparatorComponent={() => <View style={styles.separador} />}
        ListHeaderComponent={
          <View>
            <View style={styles.encabezado}>
              <View>
                <Text style={styles.titulo}>Visitas</Text>
                <Text style={styles.subtitulo}>
                  Visitas agendadas · {visitas.length} visitas
                </Text>
              </View>
              <View style={styles.botonCalendario}>
                <CalendarDays size={22} color={colors.verde} />
              </View>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtros}
            >
              {filtros.map(({ estado, etiqueta }) => {
                const activo = filtroActivo === estado;

                return (
                  <Pressable
                    key={estado}
                    onPress={() => setFiltroActivo(estado)}
                    style={[styles.chip, activo && styles.chipActivo]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: activo }}
                    accessibilityLabel={etiqueta}
                  >
                    <Text
                      style={[
                        styles.textoChip,
                        activo && styles.textoChipActivo,
                      ]}
                    >
                      {etiqueta}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.sinResultados}>
            {errorVisitas || "No hay visitas en este estado."}
          </Text>
        }
      />
      <View style={styles.barraAccion}>
        <BotonRegistrarVisita />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: colors.crema,
  },
  lista: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  encabezado: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  titulo: {
    ...typography.titleXL,
    color: colors.petroleo,
  },
  subtitulo: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  botonCalendario: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.blanco,
    borderWidth: 1,
    borderColor: colors.petroleo,
    borderRadius: radius.pill,
  },
  filtros: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  chip: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    backgroundColor: colors.blanco,
    borderWidth: 1,
    borderColor: colors.petroleo,
    borderRadius: radius.pill,
  },
  chipActivo: {
    backgroundColor: colors.verde,
    borderColor: colors.verde,
  },
  textoChip: {
    ...typography.captionSemi,
    color: colors.petroleo,
  },
  textoChipActivo: {
    color: colors.blanco,
  },
  separador: {
    height: spacing.md,
  },
  tarjeta: {
    minHeight: 88,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.blanco,
    borderWidth: 1,
    borderColor: colors.petroleo,
    borderRadius: radius.md,
  },
  horario: {
    width: 48,
    alignItems: "center",
  },
  hora: {
    ...typography.bodySemi,
    color: colors.petroleo,
  },
  duracion: {
    ...typography.caption,
    color: colors.textMuted,
  },
  indicadorEstado: {
    width: 3,
    alignSelf: "stretch",
    borderRadius: radius.pill,
  },
  detalleVisita: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  filaTitulo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  nombrePaciente: {
    ...typography.bodySemi,
    flex: 1,
    minWidth: 0,
    color: colors.petroleo,
  },
  etiquetaEstado: {
    minHeight: 24,
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  textoEstado: {
    ...typography.label,
  },
  textoDetalle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  filaDireccion: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  direccion: {
    ...typography.caption,
    flex: 1,
    minWidth: 0,
    color: colors.textMuted,
  },
  sinResultados: {
    ...typography.body,
    paddingVertical: spacing.xxl,
    color: colors.textMuted,
    textAlign: "center",
  },
  barraAccion: {
    ...layout.ctaBar,
  },
});
