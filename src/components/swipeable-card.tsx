import { useRef, useState, type ReactNode } from "react"
import { Text, View, StyleSheet, Platform, type StyleProp, type ViewStyle } from "react-native"
import * as Haptics from "expo-haptics"
import Swipeable from "react-native-gesture-handler/Swipeable"

import { useTheme } from "@/hooks/use-theme"
import { radii } from "@/constants/tokens"
import HapticButton from "@/components/haptic-button"

/** Fila abierta en este momento: al abrir otra, se cierra la anterior. */
let openRow: Swipeable | null = null

export interface SwipeAction {
  icon: string
  label: string
  onPress: () => void
}

interface Props {
  onEdit: () => void
  onDelete: () => void
  editLabel?: string
  /** Acciones adicionales, que se muestran antes de Editar. */
  extraActions?: SwipeAction[]
  /** Estilo del contenedor (p. ej. el margen entre tarjetas). */
  style?: StyleProp<ViewStyle>
  /**
   * Contenido de la tarjeta. `swiped` indica si las acciones están visibles (para
   * cuadrar las esquinas con `cardShape`) y `openActions` las muestra (pulsación larga).
   */
  children: (state: { swiped: boolean; openActions: () => void }) => ReactNode
}

/** Tarjeta que, al deslizar a la izquierda o mantener pulsada, muestra los botones Editar y Eliminar. */
export default function SwipeableCard({
  onEdit,
  onDelete,
  editLabel = "Editar",
  extraActions = [],
  style,
  children,
}: Props) {
  const ref = useRef<Swipeable>(null)
  const [swiped, setSwiped] = useState(false)
  const { colors } = useTheme()

  const runAction = (action: () => void) => {
    ref.current?.close()
    action()
  }

  const renderRightActions = () => (
    <View style={[styles.actions, { backgroundColor: colors.backgroundSecondary }]}>
      {extraActions.map((action, index) => (
        <HapticButton
          key={action.label}
          style={[styles.actionBtn, index === 0 && styles.firstBtn, { backgroundColor: colors.backgroundSecondary }]}
          onPress={() => runAction(action.onPress)}
        >
          <Text style={styles.actionIcon}>{action.icon}</Text>
          <Text style={[styles.actionText, { color: colors.text }]}>{action.label}</Text>
        </HapticButton>
      ))}
      <HapticButton
        style={[
          styles.actionBtn,
          extraActions.length === 0 && styles.firstBtn,
          { backgroundColor: colors.backgroundSecondary },
        ]}
        onPress={() => runAction(onEdit)}
      >
        <Text style={styles.actionIcon}>✏️</Text>
        <Text style={[styles.actionText, { color: colors.text }]}>{editLabel}</Text>
      </HapticButton>
      <HapticButton style={[styles.actionBtn, styles.deleteBtn]} onPress={() => runAction(onDelete)}>
        <Text style={styles.actionIcon}>🗑️</Text>
        <Text style={[styles.actionText, { color: "#fff" }]}>Eliminar</Text>
      </HapticButton>
    </View>
  )

  return (
    <Swipeable
      ref={ref}
      containerStyle={style}
      renderRightActions={renderRightActions}
      overshootRight={false}
      onSwipeableWillOpen={() => {
        if (openRow && openRow !== ref.current) openRow.close()
        openRow = ref.current
        setSwiped(true)
        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      }}
      onSwipeableClose={() => {
        if (openRow === ref.current) openRow = null
        setSwiped(false)
      }}
    >
      {children({ swiped, openActions: () => ref.current?.openRight() })}
    </Swipeable>
  )
}

/** Esquinas de la tarjeta: rectas a la derecha mientras se ven las acciones. */
export const cardShape = StyleSheet.create({
  resting: {
    borderRadius: radii.lg,
  },
  swiped: {
    borderTopLeftRadius: radii.lg,
    borderBottomLeftRadius: radii.lg,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
})

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    borderTopRightRadius: radii.lg,
    borderBottomRightRadius: radii.lg,
  },
  actionBtn: {
    justifyContent: "center",
    alignItems: "center",
    width: 80,
    paddingVertical: 4,
  },
  firstBtn: {
    borderTopLeftRadius: radii.lg,
    borderBottomLeftRadius: radii.lg,
  },
  deleteBtn: {
    backgroundColor: "#FF3B30",
    borderTopRightRadius: radii.lg,
    borderBottomRightRadius: radii.lg,
  },
  actionIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  actionText: {
    fontSize: 11,
    fontWeight: "600",
  },
})
