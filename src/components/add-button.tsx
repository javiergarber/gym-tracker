import { StyleSheet, Text } from "react-native"

import { useTheme } from "@/hooks/use-theme"
import { radii, spacing, typography } from "@/constants/tokens"
import HapticButton from "@/components/haptic-button"

interface Props {
  label: string
  onPress: () => void
}

/** Botón con borde discontinuo para añadir un elemento al final de una lista ("+ Añadir día"). */
export default function AddButton({ label, onPress }: Props) {
  const { colors } = useTheme()

  return (
    <HapticButton style={[styles.button, { borderColor: colors.border }]} onPress={onPress}>
      <Text style={[styles.text, { color: colors.primary }]}>+ {label}</Text>
    </HapticButton>
  )
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: radii.lg,
    paddingVertical: spacing.lg,
    alignItems: "center",
  },
  text: {
    fontSize: typography.body.fontSize,
    fontWeight: "600",
  },
})
