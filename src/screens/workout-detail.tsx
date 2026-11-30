import { useEffect, useState } from "react"
import { Alert, StyleSheet, Text, View, Platform } from "react-native"
import { ScrollView } from "react-native-gesture-handler"
import { LinearGradient } from "expo-linear-gradient"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"

import { useTheme } from "@/hooks/use-theme"
import { useActiveWorkout } from "@/hooks/use-active-workout"
import { spacing, typography, radii } from "@/constants/tokens"
import { deleteDay, getWorkoutById, getWorkoutDays, reorder } from "@/server/database"
import HapticButton from "@/components/haptic-button"
import MiniWorkoutBar from "@/components/mini-workout-bar"
import EditDayModal from "@/components/edit-day-modal"
import ConfirmDeleteDialog from "@/components/confirm-delete-dialog"
import InfoDialog from "@/components/info-dialog"
import AddButton from "@/components/add-button"
import EditModeButton, { CardActionButton } from "@/components/edit-mode-button"
import ReorderableList from "@/components/reorderable-list"
import type { RootStackParamList } from "@/app/navigator.types"
import type { Day } from "@/constants/types"

type Props = NativeStackScreenProps<RootStackParamList, "WorkoutDetail">

export default function WorkoutDetailScreen({ route, navigation }: Props) {
  const { colors } = useTheme()
  const activeWorkout = useActiveWorkout()
  const [days, setDays] = useState<Day[] | null>(null)
  const [editing, setEditing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [editingDay, setEditingDay] = useState<Day | null>(null)
  const [addingDay, setAddingDay] = useState(false)
  const [deletingDay, setDeletingDay] = useState<Day | null>(null)
  const [deleteBlocked, setDeleteBlocked] = useState(false)

  useEffect(() => {
    ;(async () => {
      const workout = await getWorkoutById(route.params.workoutId)
      if (workout) navigation.setOptions({ title: workout.name })
      const loaded = (await getWorkoutDays(route.params.workoutId)) as Day[]
      setDays(loaded)
      // Un entrenamiento recién creado (vacío) se abre directamente en modo edición.
      if (loaded.length === 0) setEditing(true)
    })()
  }, [route.params.workoutId])

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => <EditModeButton editing={editing} onPress={() => setEditing((e) => !e)} />,
    })
  }, [navigation, editing])

  const handleDaySaved = (updated: Day) => {
    setDays((prev) => prev?.map((d) => (d.id === updated.id ? updated : d)) ?? null)
    setEditingDay(null)
  }

  const handleDayAdded = (created: Day) => {
    setDays((prev) => [...(prev ?? []), created])
    setAddingDay(false)
  }

  const handleReorder = async (ordered: Day[]) => {
    setDays(ordered)
    try {
      await reorder("days", ordered.map((d) => d.id))
    } catch (e) {
      console.error(e)
      Alert.alert("Error", "No se pudo guardar el nuevo orden")
    }
  }

  const handleDeleteRequest = (day: Day) => {
    // Borrar el día borraría también la sesión en curso.
    if (activeWorkout.isActive && activeWorkout.sessionData?.dayId === day.id) {
      setDeleteBlocked(true)
      return
    }
    setDeletingDay(day)
  }

  const handleDeleteConfirm = async () => {
    if (!deletingDay) return
    try {
      await deleteDay(deletingDay.id)
      setDays((prev) => prev?.filter((d) => d.id !== deletingDay.id) ?? null)
      setDeletingDay(null)
    } catch (e) {
      console.error(e)
      Alert.alert("Error", "No se pudo eliminar el día")
    }
  }

  if (days === null) return <View style={[styles.container, { backgroundColor: colors.background }]} />

  const renderDayContent = (day: Day, index: number) => (
    <>
      <LinearGradient
        colors={[colors.primary, colors.success]}
        style={styles.accent}
        start={{ x: 0.5, y: -index }}
        end={{ x: 0.5, y: days.length - index }}
      />
      <View style={styles.dayBody}>
        <Text style={[styles.dayName, { color: colors.text }]}>{day.name}</Text>
        {day.subtitle && (
          <Text style={[styles.daySubtitle, { color: colors.textSecondary }]}>{day.subtitle}</Text>
        )}
      </View>
    </>
  )

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MiniWorkoutBar style={{ marginBottom: spacing.sm }} />
      <ScrollView contentContainerStyle={styles.scrollContent} scrollEnabled={!dragging}>
        {days.length === 0 && (
          <Text style={[styles.empty, { color: colors.textSecondary }]}>Este entrenamiento aún no tiene días</Text>
        )}

        {editing ? (
          <>
            <ReorderableList
              data={days}
              keyExtractor={(d) => String(d.id)}
              gap={spacing.md}
              onReorder={handleReorder}
              onDragStateChange={setDragging}
              renderItem={(day, { dragHandle, isActive }) => (
                <View
                  style={[
                    styles.dayCard,
                    { backgroundColor: colors.surface },
                    isActive && { borderColor: colors.primary, borderWidth: 1.5 },
                  ]}
                >
                  {renderDayContent(day, days.indexOf(day))}
                  <CardActionButton icon="✎" label={`Editar ${day.name}`} onPress={() => setEditingDay(day)} />
                  <CardActionButton
                    icon="🗑"
                    label={`Eliminar ${day.name}`}
                    danger
                    onPress={() => handleDeleteRequest(day)}
                  />
                  {dragHandle}
                </View>
              )}
            />
            <AddButton label="Añadir día" onPress={() => setAddingDay(true)} />
          </>
        ) : (
          days.map((day, index) => (
            <HapticButton
              key={day.id}
              style={[styles.dayCard, styles.dayCardSpacing, { backgroundColor: colors.surface }]}
              onPress={() => navigation.navigate("DayDetail", { dayId: day.id })}
            >
              {renderDayContent(day, index)}
              <Text style={[styles.chevron, { color: colors.border }]}>›</Text>
            </HapticButton>
          ))
        )}
      </ScrollView>

      {editingDay && (
        <EditDayModal
          workoutId={route.params.workoutId}
          day={editingDay}
          onSaved={handleDaySaved}
          onCancel={() => setEditingDay(null)}
        />
      )}

      {addingDay && (
        <EditDayModal
          workoutId={route.params.workoutId}
          onSaved={handleDayAdded}
          onCancel={() => setAddingDay(false)}
        />
      )}

      <ConfirmDeleteDialog
        visible={deletingDay !== null}
        title="Eliminar día"
        message={`¿Seguro que quieres eliminar "${deletingDay?.name ?? ""}"? Se borrarán sus ejercicios y su historial de entrenamientos. Esta acción no se puede deshacer.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingDay(null)}
      />

      <InfoDialog
        visible={deleteBlocked}
        title="Entrenamiento en curso"
        message="Termina o cancela el entrenamiento de este día para poder eliminarlo."
        onClose={() => setDeleteBlocked(false)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    padding: spacing.lg,
  },
  empty: {
    fontSize: typography.body.fontSize,
    textAlign: "center",
    marginVertical: spacing.xxl,
  },
  dayCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.lg,
    overflow: "hidden",
    ...Platform.select({
      web: {
        boxShadow: "0 2px 6px rgba(0,0,0,0.07)",
      },
      default: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 6,
        elevation: 3,
      },
    }),
  },
  dayCardSpacing: {
    marginBottom: spacing.md,
  },
  accent: {
    width: 5,
    alignSelf: "stretch",
  },
  dayBody: {
    flex: 1,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  dayName: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
  },
  daySubtitle: {
    fontSize: typography.caption.fontSize,
    marginTop: spacing.xs,
  },
  chevron: {
    fontSize: 22,
    marginRight: spacing.lg,
    fontWeight: "300",
  },
})
