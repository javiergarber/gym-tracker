import { Text, View, StyleSheet } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import * as Haptics from "expo-haptics"

import { useTheme } from "@/hooks/use-theme"
import { typography } from "@/constants/tokens"
import HapticButton from "@/components/haptic-button"
import SwipeableCard, { cardShape } from "@/components/swipeable-card"
import type { Workout } from "@/constants/types"

interface Props {
  workout: Workout
  onPress: () => void
  onRename: () => void
  onDuplicate: () => void
  onDelete: () => void
}

export default function WorkoutCard({ workout, onPress, onRename, onDuplicate, onDelete }: Props) {
  const { colors } = useTheme()

  const formattedDate = new Date(workout.created_at).toLocaleDateString("es-ES", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

  return (
    <SwipeableCard
      style={styles.container}
      editLabel="Renombrar"
      extraActions={[{ icon: "📋", label: "Duplicar", onPress: onDuplicate }]}
      onEdit={onRename}
      onDelete={onDelete}
    >
      {({ swiped, openActions }) => (
        <HapticButton
          style={[
            styles.card,
            styles.shadow,
            { backgroundColor: colors.surface, shadowColor: colors.shadow },
            swiped ? cardShape.swiped : cardShape.resting,
          ]}
          onPress={onPress}
          onLongPress={openActions}
          activeOpacity={0.7}
          hapticStyle={Haptics.ImpactFeedbackStyle.Light}
        >
          <LinearGradient colors={[colors.primary, colors.success]} style={styles.accent} />
          <View style={styles.body}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {workout.name}
            </Text>
            <Text style={[styles.date, { color: colors.textDate }]}>{formattedDate}</Text>
          </View>
          <Text style={[styles.chevron, { color: colors.border }]}>›</Text>
        </HapticButton>
      )}
    </SwipeableCard>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  shadow: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  accent: {
    width: 5,
    alignSelf: "stretch",
  },
  body: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    marginBottom: 4,
  },
  date: {
    fontSize: typography.captionSmall.fontSize,
  },
  chevron: {
    fontSize: 22,
    marginRight: 16,
    fontWeight: "300",
  },
})
