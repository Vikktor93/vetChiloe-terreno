import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  BriefcaseMedical,
  CalendarDays,
  ChevronDown,
  Clock3,
  MapPin,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import {
  colors,
  radius,
  spacing,
  typography,
} from "../constants/tema";
import { usePacientes } from "../hooks/usePaciente";
import { registrarVisita } from "../services/visitas";

const motivos = ["Control", "Vacuna", "Urgencia", "Desparasitación", "Otro"];

export default function BotonRegistrarVisita({
  accessibilityLabel = "Registrar visita",
}) {
  const { pacientes, cargando, error, recargar } = usePacientes();
  const [visible, setVisible] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorRegistro, setErrorRegistro] = useState("");
  const [primeraVisita, setPrimeraVisita] = useState(true);
  const [motivo, setMotivo] = useState("");
  const [motivoOtro, setMotivoOtro] = useState("");
  const [pacienteId, setPacienteId] = useState(null);
  const [selectorPacientesVisible, setSelectorPacientesVisible] = useState(false);
  const [fecha, setFecha] = useState(() => new Date());
  const [selectorFecha, setSelectorFecha] = useState(null);
  const [direccion, setDireccion] = useState("");
  const [notas, setNotas] = useState("");
  const pacienteSeleccionado =
    pacientes.find((paciente) => String(paciente.id) === String(pacienteId)) ??
    pacientes[0];

  const alPresionar = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch((error) => {
      console.error(
        "No se pudo ejecutar la respuesta háptica al registrar visita.",
        error,
      );
    });
    setVisible(true);
  };

  const guardar = async () => {
    if (!pacienteSeleccionado) {
      setErrorRegistro("Selecciona un paciente antes de agendar la visita.");
      return;
    }

    const predio = direccion.trim();
    if (!predio) {
      setErrorRegistro("Ingresa el nombre o la dirección del predio.");
      return;
    }

    const motivoVisita =
      motivo === "Otro" ? motivoOtro.trim() : motivo;
    if (!motivoVisita) {
      setErrorRegistro("Selecciona o especifica el motivo de la visita.");
      return;
    }

    setGuardando(true);
    setErrorRegistro("");
    try {
      await registrarVisita({
        pacienteId: String(pacienteSeleccionado.id),
        paciente: pacienteSeleccionado.nombre,
        especie: pacienteSeleccionado.especie,
        fechaVisita: fecha,
        hora: horaFormateada,
        direccion: predio,
        predio,
        motivo: motivoVisita,
        primeraVisita,
        notas: notas.trim(),
        estado: "Pendiente",
        duracion: "60 min",
      });
      setVisible(false);
    } catch (error) {
      console.error("No se pudo registrar la visita en Firebase.", error);
      setErrorRegistro(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la visita. Inténtalo nuevamente.",
      );
    } finally {
      setGuardando(false);
    }
  };

  const actualizarFechaHora = (event, nuevaFecha) => {
    if (event.type === "set" && nuevaFecha) {
      setFecha(nuevaFecha);
    }
    if (Platform.OS !== "ios" || event.type === "dismissed") {
      setSelectorFecha(null);
    }
  };

  const fechaFormateada = new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(fecha);
  const horaFormateada = new Intl.DateTimeFormat("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(fecha);

  return (
    <>
      <Pressable
        style={({ hovered, pressed }) => [
          styles.boton,
          (hovered || pressed) && styles.botonPresionado,
        ]}
        onPress={alPresionar}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        <Text style={styles.texto}>+ Registrar visita</Text>
      </Pressable>

      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setVisible(false)}
      >
        <SafeAreaView edges={["top"]} style={styles.modalContenedor}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.modalFlex}
          >
            <View style={styles.encabezadoModal}>
              <Pressable
                onPress={() => setVisible(false)}
                style={styles.botonVolver}
                accessibilityRole="button"
                accessibilityLabel="Cerrar formulario"
              >
                <ArrowLeft size={20} color={colors.petroleo} />
              </Pressable>
              <Text style={styles.tituloModal}>Agendar visita</Text>
              <View style={styles.encabezadoEspacio} />
            </View>

            <View style={styles.progresoFondo}>
              <View style={styles.progresoActivo} />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.formulario}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.paso}>PASO 2 DE 2 · PRIMERA VISITA</Text>

              {cargando ? (
                <View style={styles.estadoPacientes}>
                  <ActivityIndicator color={colors.verde} />
                  <Text style={styles.detallePaciente}>
                    Cargando pacientes...
                  </Text>
                </View>
              ) : error ? (
                <View style={styles.estadoPacientes}>
                  <Text style={styles.errorPacientes}>{error}</Text>
                  <Pressable
                    onPress={recargar}
                    accessibilityRole="button"
                    style={styles.botonReintentar}
                  >
                    <Text style={styles.textoReintentar}>Reintentar</Text>
                  </Pressable>
                </View>
              ) : pacientes.length === 0 ? (
                <Text style={styles.errorPacientes}>
                  No hay pacientes disponibles para agendar.
                </Text>
              ) : (
                <>
                  <Pressable
                    onPress={() =>
                      setSelectorPacientesVisible(!selectorPacientesVisible)
                    }
                    style={styles.tarjetaPaciente}
                    accessibilityRole="button"
                    accessibilityLabel="Elegir paciente"
                    accessibilityState={{
                      expanded: selectorPacientesVisible,
                    }}
                  >
                    <View style={styles.iconoPaciente}>
                      <BriefcaseMedical size={19} color={colors.verde} />
                    </View>
                    <View style={styles.datosPaciente}>
                      <Text style={styles.nombrePaciente}>
                        {pacienteSeleccionado?.nombre}
                      </Text>
                      <Text style={styles.detallePaciente}>
                        {pacienteSeleccionado
                          ? `${pacienteSeleccionado.especie} · ${pacienteSeleccionado.edad} · Atención ${pacienteSeleccionado.numero_atencion}`
                          : "Selecciona una mascota"}
                      </Text>
                    </View>
                    <ChevronDown size={20} color={colors.verde} />
                  </Pressable>
                  {selectorPacientesVisible && (
                    <View style={styles.listaPacientes}>
                      {pacientes.map((paciente) => {
                        const seleccionado =
                          String(paciente.id) ===
                          String(pacienteSeleccionado?.id);
                        return (
                          <Pressable
                            key={String(paciente.id)}
                            onPress={() => {
                              setPacienteId(paciente.id);
                              setSelectorPacientesVisible(false);
                            }}
                            style={[
                              styles.opcionPaciente,
                              seleccionado && styles.opcionPacienteActiva,
                            ]}
                            accessibilityRole="button"
                            accessibilityState={{ selected: seleccionado }}
                          >
                            <Text style={styles.nombrePaciente}>
                              {paciente.nombre}
                            </Text>
                            <Text style={styles.detallePaciente}>
                              {paciente.especie} · {paciente.edad} · Atención{" "}
                              {paciente.numero_atencion}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                </>
              )}

              <View style={styles.filaPrimeraVisita}>
                <Text style={styles.textoPrimeraVisita}>Agendar primera visita</Text>
                <Switch
                  value={primeraVisita}
                  onValueChange={setPrimeraVisita}
                  trackColor={{ false: colors.textMuted, true: colors.verde }}
                  thumbColor={colors.blanco}
                  accessibilityLabel="Agendar primera visita"
                />
              </View>

              <View style={styles.filaCampos}>
                <View style={styles.campoMitad}>
                  <Text style={styles.etiqueta}>Fecha</Text>
                  <Pressable
                    onPress={() => setSelectorFecha("date")}
                    style={styles.campoIcono}
                    accessibilityRole="button"
                    accessibilityLabel={`Fecha de la visita: ${fechaFormateada}`}
                  >
                    <CalendarDays size={18} color={colors.petroleo} />
                    <Text style={styles.valorFecha}>{fechaFormateada}</Text>
                  </Pressable>
                </View>
                <View style={styles.campoMitad}>
                  <Text style={styles.etiqueta}>Hora</Text>
                  <Pressable
                    onPress={() => setSelectorFecha("time")}
                    style={styles.campoIcono}
                    accessibilityRole="button"
                    accessibilityLabel={`Hora de la visita: ${horaFormateada}`}
                  >
                    <Clock3 size={18} color={colors.petroleo} />
                    <Text style={styles.valorFecha}>{horaFormateada}</Text>
                  </Pressable>
                </View>
              </View>
              {selectorFecha && (
                <View style={styles.selectorFecha}>
                  <DateTimePicker
                    value={fecha}
                    mode={selectorFecha}
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={actualizarFechaHora}
                    locale="es-CL"
                  />
                  {Platform.OS === "ios" && (
                    <Pressable
                      onPress={() => setSelectorFecha(null)}
                      style={styles.botonListoFecha}
                      accessibilityRole="button"
                    >
                      <Text style={styles.textoListoFecha}>Listo</Text>
                    </Pressable>
                  )}
                </View>
              )}

              <View style={styles.campoCompleto}>
                <Text style={styles.etiqueta}>Predio / dirección de la visita</Text>
                <View style={styles.campoIcono}>
                  <MapPin size={18} color={colors.petroleo} />
                  <TextInput
                    value={direccion}
                    onChangeText={setDireccion}
                    style={styles.inputConIcono}
                    accessibilityLabel="Predio o dirección de la visita"
                    placeholder="Nombre o dirección del predio"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              </View>

              <Text style={styles.etiqueta}>Motivo</Text>
              <View style={styles.chipsMotivo}>
                {motivos.map((item) => {
                  const activo = motivo === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setMotivo(item)}
                      style={[
                        styles.chipMotivo,
                        activo && styles.chipMotivoActivo,
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: activo }}
                    >
                      <Text
                        style={[
                          styles.textoChipMotivo,
                          activo && styles.textoChipMotivoActivo,
                        ]}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {motivo === "Otro" && (
                <TextInput
                  value={motivoOtro}
                  onChangeText={setMotivoOtro}
                  style={styles.inputMotivoOtro}
                  accessibilityLabel="Especifica otro motivo"
                  placeholder="Escribe el motivo"
                  placeholderTextColor={colors.textMuted}
                />
              )}

              <View style={styles.campoCompleto}>
                <Text style={styles.etiqueta}>Notas para la visita</Text>
                <TextInput
                  value={notas}
                  onChangeText={setNotas}
                  multiline
                  style={styles.textarea}
                  accessibilityLabel="Notas para la visita"
                  textAlignVertical="top"
                />
              </View>
            </ScrollView>

            {errorRegistro ? (
              <Text style={styles.errorPacientes}>{errorRegistro}</Text>
            ) : null}
            <View style={styles.accionesModal}>
              <Pressable
                onPress={() => setVisible(false)}
                style={styles.botonAtras}
                accessibilityRole="button"
                disabled={guardando}
              >
                <Text style={styles.textoAtras}>Atrás</Text>
              </Pressable>
              <Pressable
                onPress={guardar}
                style={styles.botonGuardar}
                accessibilityRole="button"
                disabled={guardando}
              >
                {guardando ? (
                  <ActivityIndicator color={colors.blanco} />
                ) : (
                  <Text style={styles.textoGuardar}>✓  Guardar y agendar</Text>
                )}
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  boton: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.verde,
  },
  botonPresionado: {
    backgroundColor: colors.petroleo,
  },
  texto: {
    ...typography.button,
    color: colors.blanco,
  },
  modalContenedor: {
    flex: 1,
    backgroundColor: colors.crema,
  },
  modalFlex: {
    flex: 1,
  },
  encabezadoModal: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
  },
  botonVolver: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.blanco,
  },
  tituloModal: {
    ...typography.bodySemi,
    color: colors.petroleo,
  },
  encabezadoEspacio: {
    width: 36,
  },
  progresoFondo: {
    height: 4,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.blanco,
  },
  progresoActivo: {
    width: "100%",
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.verde,
  },
  formulario: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  paso: {
    ...typography.label,
    color: colors.verde,
    marginBottom: spacing.sm,
  },
  tarjetaPaciente: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
    borderRadius: radius.md,
    backgroundColor: "#ddecbb",
  },
  estadoPacientes: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorPacientes: {
    ...typography.caption,
    color: colors.carmesi,
    marginBottom: spacing.sm,
  },
  botonReintentar: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  textoReintentar: {
    ...typography.captionSemi,
    color: colors.petroleo,
  },
  listaPacientes: {
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.petroleo,
    borderRadius: radius.md,
    backgroundColor: colors.blanco,
  },
  opcionPaciente: {
    minHeight: 56,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.crema,
  },
  opcionPacienteActiva: {
    backgroundColor: "#ddecbb",
  },
  iconoPaciente: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.blanco,
  },
  datosPaciente: {
    flex: 1,
  },
  nombrePaciente: {
    ...typography.bodySemi,
    color: colors.verde,
  },
  detallePaciente: {
    ...typography.caption,
    color: colors.textMuted,
  },
  filaPrimeraVisita: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.petroleo,
    borderRadius: radius.md,
    backgroundColor: colors.blanco,
  },
  textoPrimeraVisita: {
    ...typography.captionSemi,
    color: colors.petroleo,
  },
  filaCampos: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  campoMitad: {
    flex: 1,
  },
  campoCompleto: {
    marginBottom: spacing.md,
  },
  etiqueta: {
    ...typography.caption,
    color: colors.petroleo,
    marginBottom: 6,
  },
  campoIcono: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.verde,
    borderRadius: radius.sm,
    backgroundColor: colors.blanco,
  },
  inputConIcono: {
    ...typography.caption,
    flex: 1,
    minHeight: 42,
    color: colors.petroleo,
  },
  valorFecha: {
    ...typography.caption,
    flex: 1,
    color: colors.petroleo,
  },
  selectorFecha: {
    alignItems: "center",
    marginBottom: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.blanco,
  },
  botonListoFecha: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    alignSelf: "flex-end",
  },
  textoListoFecha: {
    ...typography.button,
    color: colors.verde,
  },
  chipsMotivo: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  chipMotivo: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.verde,
    borderRadius: radius.pill,
    backgroundColor: colors.blanco,
  },
  chipMotivoActivo: {
    backgroundColor: colors.petroleo,
    borderColor: colors.petroleo,
  },
  textoChipMotivo: {
    ...typography.caption,
    color: colors.petroleo,
  },
  textoChipMotivoActivo: {
    color: colors.blanco,
  },
  inputMotivoOtro: {
    ...typography.caption,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.verde,
    borderRadius: radius.sm,
    backgroundColor: colors.blanco,
    color: colors.petroleo,
  },
  textarea: {
    ...typography.caption,
    minHeight: 70,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.verde,
    borderRadius: radius.sm,
    backgroundColor: colors.blanco,
    color: colors.petroleo,
  },
  accionesModal: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: "#edf0df",
    backgroundColor: colors.crema,
  },
  botonAtras: {
    flex: 1,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.verde,
    borderRadius: radius.pill,
  },
  textoAtras: {
    ...typography.button,
    color: colors.petroleo,
  },
  botonGuardar: {
    flex: 2,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.verde,
  },
  textoGuardar: {
    ...typography.button,
    color: colors.blanco,
  },
});
