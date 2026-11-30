import { Modal, Pressable, StyleSheet, Text, View } from "react-native"

import { useTheme } from "@/hooks/use-theme"
import { typography, radii, spacing } from "@/constants/tokens"
import HapticButton from "@/components/haptic-button"

interface Props {
  visible: boolean
  title: string
  message: string
  buttonText?: string
  onClose: () => void
}

/** Aviso con un único botón para cerrarlo. */
export default function InfoDialog({ visible, title, message, buttonText = "Entendido", onClose }: Props) {
  const { colors } = useTheme()

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={[styles.overlay, { backgroundColor: colors.overlay }]} onPress={onClose}>
        <View style={[styles.dialog, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
          <HapticButton style={[styles.button, { backgroundColor: colors.backgroundSecondary }]} onPress={onClose}>
            <Text style={[styles.buttonText, { color: colors.text }]}>{buttonText}</Text>
          </HapticButton>
        </View>
      </Pressable>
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
  },
  title: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
    marginBottom: spacing.sm,
  },
  message: {
    fontSize: typography.body.fontSize,
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  button: {
    borderRadius: radii.sm,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonText: {
    fontSize: typography.body.fontSize,
    fontWeight: "600",
  },
})
