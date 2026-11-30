import { useState } from "react"
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from "react-native"

import { useTheme } from "@/hooks/use-theme"
import { typography, radii, spacing } from "@/constants/tokens"
import HapticButton from "@/components/haptic-button"

export interface EditField {
  key: string
  label: string
  initialValue: string
  placeholder?: string
  /** Texto de ayuda bajo el campo. */
  hint?: string
  /** Devuelve un mensaje de error, o null si el valor (ya recortado) es válido. */
  validate?: (value: string) => string | null
  keyboardType?: KeyboardTypeOptions
  /** Valores sugeridos mientras se escribe (se filtran por lo escrito, sin tildes ni mayúsculas). */
  suggestions?: string[]
}

const MAX_SUGGESTIONS = 5

/** Minúsculas y sin tildes, para comparar "jalon" con "Jalón". */
function normalize(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim()
}

/** Sugerencias que contienen lo escrito: primero las que empiezan igual. Vacío si ya coincide con una. */
function matchSuggestions(value: string, suggestions: string[]): string[] {
  const query = normalize(value)
  if (!query) return []
  if (suggestions.some((s) => normalize(s) === query)) return []
  const matches = suggestions.filter((s) => normalize(s).includes(query))
  const starts = matches.filter((s) => normalize(s).startsWith(query))
  const rest = matches.filter((s) => !normalize(s).startsWith(query))
  return [...starts, ...rest].slice(0, MAX_SUGGESTIONS)
}

interface Props {
  visible: boolean
  title: string
  fields: EditField[]
  confirmText?: string
  /** Si es true (por defecto), el botón de confirmar se desactiva mientras no haya cambios. */
  requireChanges?: boolean
  onConfirm: (values: Record<string, string>) => void
  onCancel: () => void
}

/**
 * Diálogo de edición con varios campos de texto. Los valores se devuelven recortados (trim).
 * Montarlo con un `key` distinto por elemento editado para que reinicie sus valores.
 */
export default function EditFieldsModal({
  visible,
  title,
  fields,
  confirmText = "Guardar",
  requireChanges = true,
  onConfirm,
  onCancel,
}: Props) {
  const { colors } = useTheme()
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, f.initialValue])),
  )

  const errors = Object.fromEntries(
    fields.map((f) => [f.key, f.validate?.(values[f.key].trim()) ?? null]),
  )
  const hasErrors = Object.values(errors).some(Boolean)
  const hasChanges = fields.some((f) => values[f.key].trim() !== f.initialValue.trim())
  const isValid = !hasErrors && (hasChanges || !requireChanges)

  const handleConfirm = () => {
    if (!isValid) return
    onConfirm(Object.fromEntries(fields.map((f) => [f.key, values[f.key].trim()])))
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <KeyboardAvoidingView
        style={[styles.overlay, { backgroundColor: colors.overlay }]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.dialog, { backgroundColor: colors.surface }]}>
          <ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

            {fields.map((field, index) => {
              const changed = values[field.key] !== field.initialValue
              const error = changed ? errors[field.key] : null
              const suggestions =
                field.suggestions && changed ? matchSuggestions(values[field.key], field.suggestions) : []
              return (
                <View key={field.key} style={styles.field}>
                  <Text style={[styles.label, { color: colors.textTertiary }]}>{field.label}</Text>
                  <TextInput
                    style={[
                      styles.input,
                      { borderColor: error ? colors.danger : colors.border, color: colors.text },
                    ]}
                    value={values[field.key]}
                    onChangeText={(text) => setValues((prev) => ({ ...prev, [field.key]: text }))}
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.textMuted}
                    keyboardType={field.keyboardType}
                    autoFocus={index === 0}
                    returnKeyType={index === fields.length - 1 ? "done" : "next"}
                    onSubmitEditing={index === fields.length - 1 ? handleConfirm : undefined}
                  />
                  {suggestions.length > 0 && (
                    <View style={[styles.suggestions, { backgroundColor: colors.backgroundSecondary }]}>
                      <Text style={[styles.suggestionsLabel, { color: colors.textMuted }]}>Ya usados en tus rutinas</Text>
                      {suggestions.map((suggestion, i) => (
                        <HapticButton
                          key={suggestion}
                          style={[
                            styles.suggestion,
                            i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
                          ]}
                          onPress={() => setValues((prev) => ({ ...prev, [field.key]: suggestion }))}
                        >
                          <Text style={[styles.suggestionText, { color: colors.primary }]}>{suggestion}</Text>
                        </HapticButton>
                      ))}
                    </View>
                  )}
                  {error ? (
                    <Text style={[styles.hint, { color: colors.danger }]}>{error}</Text>
                  ) : field.hint ? (
                    <Text style={[styles.hint, { color: colors.textMuted }]}>{field.hint}</Text>
                  ) : null}
                </View>
              )
            })}

            <View style={styles.actions}>
              <HapticButton style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={onCancel}>
                <Text style={[styles.cancelText, { color: colors.textTertiary }]}>Cancelar</Text>
              </HapticButton>
              <HapticButton
                style={[styles.confirmBtn, { backgroundColor: isValid ? colors.primary : colors.disabled }]}
                onPress={handleConfirm}
                disabled={!isValid}
              >
                <Text style={[styles.confirmText, { color: colors.surface }]}>{confirmText}</Text>
              </HapticButton>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xxl,
  },
  dialog: {
    borderRadius: radii.xl,
    padding: spacing.xxl,
    width: "100%",
    maxWidth: 400,
    maxHeight: "90%",
  },
  title: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
    marginBottom: spacing.lg,
  },
  field: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: typography.caption.fontSize,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: radii.sm,
    padding: 14,
    fontSize: typography.body.fontSize,
  },
  hint: {
    fontSize: typography.captionSmall.fontSize,
    marginTop: spacing.xs,
  },
  suggestions: {
    borderRadius: radii.sm,
    marginTop: spacing.xs,
    overflow: "hidden",
  },
  suggestionsLabel: {
    fontSize: typography.captionSmall.fontSize,
    paddingHorizontal: 14,
    paddingTop: spacing.sm,
  },
  suggestion: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: 14,
  },
  suggestionText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: "center",
  },
  cancelText: {
    fontSize: typography.body.fontSize,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: radii.sm,
    alignItems: "center",
  },
  confirmText: {
    fontSize: typography.body.fontSize,
    fontWeight: "600",
  },
})
