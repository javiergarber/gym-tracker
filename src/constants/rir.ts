// Etiquetas de RIR que guardan los botones de acción en `session_sets.rir_label`.
export type RirLabel = "perfecta" | "fallo" | "rir1-2" | "rir3+"

/**
 * Repeticiones en reserva equivalentes a cada etiqueta, usadas para estimar el 1RM.
 * "fallo" es negativo: significa que no se llegó a las repeticiones del CSV.
 * Ajusta aquí la escala si cambia el criterio.
 */
export const RIR_VALUES: Record<RirLabel, number> = {
  fallo: -2,
  perfecta: 0,
  "rir1-2": 1.5,
  "rir3+": 3,
}

export const RIR_DISPLAY: Record<RirLabel, string> = {
  perfecta: "Perfecta",
  fallo: "Al fallo",
  "rir1-2": "RIR 1-2",
  "rir3+": "RIR 3+",
}

/** Mismos colores que los botones de acción de la sesión activa. */
export function getRirColor(label: string, primary: string): string {
  switch (label) {
    case "perfecta":
      return "#00897B"
    case "fallo":
      return "#D32F2F"
    case "rir1-2":
      return primary
    case "rir3+":
      return "#9C27B0"
    default:
      return "#71717A"
  }
}

export function isRirLabel(label: string): label is RirLabel {
  return label in RIR_VALUES
}
