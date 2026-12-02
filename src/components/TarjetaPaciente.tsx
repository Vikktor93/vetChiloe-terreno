import { Platform, View, Text, Image, Pressable, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import type { Paciente } from "@/types/paciente";
import {
  Colores,
  Espacio,
  Radio,
  Sombra,
  TAMANO_TACTIL,
  Tipografia,
} from "@/constants/tema";

type Props = { paciente: Paciente };

const FOTO = TAMANO_TACTIL + Espacio.xl;
const IR = TAMANO_TACTIL - Espacio.s;

const MESES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/** "2026-10-28" o "2026-10-28T00:00:00Z" → "28 oct"; el año solo si no es el actual. */
function fechaCorta(iso?: string | null): string | null {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
    String(iso ?? "").slice(0, 10),
  );
  if (partes === null) return null;

  const anio = Number(partes[1]);
  const mes = Number(partes[2]);
  const dia = Number(partes[3]);
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return null;

  const mismoAnio = anio === new Date().getFullYear();
  return `${dia} ${MESES[mes - 1]}${mismoAnio ? "" : ` ${anio}`}`;
}

export default function TarjetaPaciente({ paciente }: Props) {
  const visita = fechaCorta(paciente.ultima_visita);

  return (
    <Link
      href={{ pathname: "/pacientes/[id]", params: { id: paciente.id } }}
      asChild
    >
      {/* `Link asChild` aplana el `style` del hijo a través del Slot: un style
          función se pierde. Por eso el layout vive en el View interno. */}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Ver ficha de ${paciente.nombre}`}
        accessibilityHint="Abre la ficha clínica del paciente"
      >
        {({ pressed }) => (
          <View style={[styles.tarjeta, pressed && styles.presionada]}>
            {paciente.foto ? (
              <Image source={{ uri: paciente.foto }} style={styles.foto} />
            ) : (
              <View style={[styles.foto, styles.fotoVacia]}>
                <Ionicons
                  name="paw"
                  size={FOTO / 2}
                  color={Colores.textoSecundario}
                  aria-hidden
                />
              </View>
            )}
            <View style={styles.info}>
              <Text style={styles.nombre}>{paciente.nombre}</Text>
              <View style={styles.chips}>
                <View style={styles.chip}>
                  <Text style={styles.chipTexto}>{paciente.especie}</Text>
                </View>
                <Text style={styles.edad}>{paciente.edad} años</Text>
              </View>
              {visita !== null && (
                <Text style={styles.visita}>Última visita · {visita}</Text>
              )}
              <Text style={styles.numero}>{paciente.numero_atencion}</Text>
            </View>
            <View style={styles.ir}>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={Colores.primario}
                aria-hidden
              />
            </View>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Espacio.m,
    padding: Espacio.m,
    borderRadius: Radio.l,
    borderWidth: 1,
    borderColor: Colores.borde,
    backgroundColor: Colores.tarjeta,
    ...Sombra.tarjeta,
  },
  presionada: { backgroundColor: Colores.fondo, shadowOpacity: 0, elevation: 0 },
  foto: {
    width: FOTO,
    height: FOTO,
    borderRadius: Radio.m,
    backgroundColor: Colores.fondo,
  },
  fotoVacia: { alignItems: "center", justifyContent: "center" },
  info: { flex: 1, minWidth: 0, gap: Espacio.xs },
  nombre: { ...Tipografia.subtitulo, color: Colores.texto },
  chips: { flexDirection: "row", alignItems: "center", gap: Espacio.s },
  chip: {
    borderRadius: Radio.pastilla,
    paddingHorizontal: Espacio.s,
    paddingVertical: Espacio.xs,
    backgroundColor: Colores.primarioSuave,
  },
  chipTexto: { ...Tipografia.etiqueta, color: Colores.primario },
  edad: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  visita: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  numero: {
    ...Tipografia.etiqueta,
    color: Colores.textoSecundario,
    fontFamily: Platform.select({ ios: "Menlo", default: "monospace" }),
    fontVariant: ["tabular-nums"],
  },
  ir: {
    width: IR,
    height: IR,
    borderRadius: Radio.pastilla,
    borderWidth: 2,
    borderColor: Colores.primario,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colores.tarjeta,
  },
});
