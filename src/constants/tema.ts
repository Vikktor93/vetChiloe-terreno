import type { ViewStyle } from "react-native";

export const Colores = {
  primario: "#6A43A8",
  primarioOscuro: "#4E3480",
  primarioSuave: "#EFE8FA",
  fondo: "#F6F2FC",
  tarjeta: "#FFFFFF",
  borde: "#E4DCF2",
  texto: "#2B2733",
  textoSecundario: "#6B6577",
  exito: "#1E7A4C",
  alerta: "#B8243A",
} as const;

export const Espacio = { xs: 4, s: 8, m: 16, l: 24, xl: 32 };

export const Radio = { s: 8, m: 12, l: 16, pastilla: 999 };

export const TAMANO_TACTIL = 48;

export const Tipografia = {
  titulo: { fontSize: 24, fontWeight: "700" },
  subtitulo: { fontSize: 18, fontWeight: "600" },
  cuerpo: { fontSize: 16 },
  cuerpoFuerte: { fontSize: 16, fontWeight: "600" },
  etiqueta: { fontSize: 14 },
} as const;

export const Sombra: Record<"tarjeta", ViewStyle> = {
  tarjeta: {
    shadowColor: Colores.primarioOscuro,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
};
