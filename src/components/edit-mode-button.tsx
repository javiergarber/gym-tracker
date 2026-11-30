import { StyleSheet, Text } from "react-native"

import { useTheme } from "@/hooks/use-theme"
import { spacing, typography } from "@/constants/tokens"
import HapticButton from "@/components/haptic-button"

/** Botón de la cabecera para entrar ("Editar") y salir ("Listo") del modo edición. */
export default function EditModeButton({ editing, onPress }: { editing: boolean; onPress: () => void }) {
  const { colors } = useTheme()
  return (
    <HapticButton onPress={onPress} hitSlop={8} style={styles.headerButton}>
      <Text style={[styles.headerText, { color: colors.primary }, editing && styles.headerTextDone]}>
        {editing ? "Listo" : "Editar"}
      </Text>
    </HapticButton>
  )
}

interface CardActionProps {
  icon: string
  /** Texto para lectores de pantalla. */
  label: string
  danger?: boolean
  onPress: () => void
}

/** Botón de icono (✎, 🗑) dentro de una tarjeta en modo edición. */
export function CardActionButton({ icon, label, danger, onPress }: CardActionProps) {
  const { colors } = useTheme()
  return (
    <HapticButton onPress={onPress} hitSlop={4} style={styles.cardAction} accessibilityLabel={label}>
      <Text style={[styles.cardActionIcon, { color: danger ? colors.danger : colors.textTertiary }]}>{icon}</Text>
    </HapticButton>
  )
}

const styles = StyleSheet.create({
  headerButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  headerText: {
    fontSize: typography.body.fontSize,
    fontWeight: "500",
  },
  headerTextDone: {
    fontWeight: "700",
  },
  cardAction: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
  },
  cardActionIcon: {
    fontSize: 20,
  },
})
