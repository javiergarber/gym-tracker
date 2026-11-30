import { useCallback, useEffect, useState } from "react"
import { Alert, StyleSheet, Text, View, Platform, Modal, Pressable } from "react-native"
import { ScrollView } from "react-native-gesture-handler"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"

import { useTheme } from "@/hooks/use-theme"
import { useActiveWorkout } from "@/hooks/use-active-workout"
import { spacing, typography, radii } from "@/constants/tokens"
import {
  getDayById,
  getDayExercises,
  deleteSession,
  updateExercise,
  deleteExercise,
  createExercise,
  reorder,
  getExerciseNames,
} from "@/server/database"
import HapticButton from "@/components/haptic-button"
import MiniWorkoutBar from "@/components/mini-workout-bar"
import EditFieldsModal from "@/components/edit-fields-modal"
import ConfirmDeleteDialog from "@/components/confirm-delete-dialog"
import InfoDialog from "@/components/info-dialog"
import AddButton from "@/components/add-button"
import EditModeButton, { CardActionButton } from "@/components/edit-mode-button"
import ReorderableList from "@/components/reorderable-list"
import type { RootStackParamList } from "@/app/navigator.types"
import type { Day, ExerciseWithSets } from "@/constants/types"

function validateSeries(value: string): string | null {
  const count = Number(value.match(/^\d+/)?.[0])
  if (!value) return "Las series son obligatorias"
  if (!/^\d+(\s*-\s*\d+)?$/.test(value)) return "Usa un número (4) o un rango (3-4)"
  if (count < 1 || count > 20) return "Entre 1 y 20 series"
  return null
}

function validateReps(value: string): string | null {
  if (!value) return null
  if (!/\d/.test(value) || !/^[\d\s,;/-]+$/.test(value)) return "Usa 12, 10-12 o 12,10,8,6"
  return null
}

function formatSets(exercise: ExerciseWithSets): string {
  const allReps = exercise.sets.map((s) => s.reps?.trim()).filter(Boolean)
  if (allReps.length === 0) return `${exercise.sets.length} series`

  const uniqueReps = [...new Set(allReps)]

  return uniqueReps.length === 1
    ? `${exercise.sets.length}x${uniqueReps[0]}`
    : `${exercise.sets.length}x${allReps.join(",")}`
}

function ExerciseInfo({ exercise }: { exercise: ExerciseWithSets }) {
  const { colors } = useTheme()
  return (
    <View style={styles.exerciseBody}>
      <Text style={[styles.exerciseName, { color: colors.text }]}>{exercise.name}</Text>
      <Text style={[styles.exerciseMeta, { color: colors.textTertiary }]}>{formatSets(exercise)}</Text>
    </View>
  )
}

type Props = NativeStackScreenProps<RootStackParamList, "DayDetail">

export default function DayDetailScreen({ route, navigation }: Props) {
  const { colors } = useTheme()
  const activeWorkout = useActiveWorkout()
  const [day, setDay] = useState<Day | null>(null)
  const [exercises, setExercises] = useState<ExerciseWithSets[] | null>(null)
  const [editing, setEditing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [showActiveWarning, setShowActiveWarning] = useState(false)
  /** Diálogo de ejercicio abierto: con `exercise` edita ese ejercicio; con null crea uno nuevo. */
  const [exerciseForm, setExerciseForm] = useState<{ exercise: ExerciseWithSets | null } | null>(null)
  const editingExercise = exerciseForm?.exercise ?? null
  const [deletingExercise, setDeletingExercise] = useState<ExerciseWithSets | null>(null)
  const [editBlocked, setEditBlocked] = useState(false)
  const [exerciseNames, setExerciseNames] = useState<string[]>([])

  // Nombres ya usados en cualquier rutina, para sugerirlos al escribir el nombre de un ejercicio.
  useEffect(() => {
    if (exerciseForm) getExerciseNames().then(setExerciseNames).catch(console.error)
  }, [exerciseForm])

  const loadExercises = useCallback(async () => {
    setExercises(await getDayExercises(route.params.dayId))
  }, [route.params.dayId])

  useEffect(() => {
    ;(async () => {
      const dayData = await getDayById(route.params.dayId)
      if (dayData) {
        setDay(dayData)
        navigation.setOptions({ title: dayData.name })
      }
      await loadExercises()
    })()
  }, [route.params.dayId, loadExercises])

  /** Con un entrenamiento en curso en este día, cambiar sus ejercicios descuadraría la sesión. */
  const trainingThisDay = activeWorkout.isActive && activeWorkout.sessionData?.dayId === route.params.dayId

  const toggleEditing = useCallback(() => {
    if (!editing && trainingThisDay) {
      setEditBlocked(true)
      return
    }
    setEditing(!editing)
  }, [editing, trainingThisDay])

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => <EditModeButton editing={editing} onPress={toggleEditing} />,
    })
  }, [navigation, editing, toggleEditing])

  // Un día sin ejercicios se abre directamente en modo edición.
  const isEmpty = exercises?.length === 0
  useEffect(() => {
    if (isEmpty && !trainingThisDay) setEditing(true)
  }, [isEmpty])

  const handleReorder = async (ordered: ExerciseWithSets[]) => {
    setExercises(ordered)
    try {
      await reorder("exercises", ordered.map((e) => e.id))
    } catch (err) {
      console.error(err)
      Alert.alert("Error", "No se pudo guardar el nuevo orden")
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deletingExercise) return
    try {
      await deleteExercise(deletingExercise.id)
      setDeletingExercise(null)
      await loadExercises()
    } catch (e) {
      console.error(e)
      Alert.alert("Error", "No se pudo eliminar el ejercicio")
    }
  }

  const handleExerciseSaved = async (values: Record<string, string>) => {
    const data = { name: values.name, series: values.series, reps: values.reps }
    try {
      if (editingExercise) {
        await updateExercise(editingExercise.id, data)
      } else {
        await createExercise(route.params.dayId, data)
      }
      setExerciseForm(null)
      await loadExercises()
    } catch (e) {
      console.error(e)
      Alert.alert("Error", "No se pudo guardar el ejercicio")
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MiniWorkoutBar />
      <ScrollView contentContainerStyle={styles.listContent} scrollEnabled={!dragging}>
        {day?.subtitle ? (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{day.subtitle}</Text>
        ) : null}
        {isEmpty && (
          <Text style={[styles.empty, { color: colors.textSecondary }]}>Este día aún no tiene ejercicios</Text>
        )}

        {editing ? (
          <>
            <ReorderableList
              data={exercises ?? []}
              keyExtractor={(e) => String(e.id)}
              gap={spacing.md}
              onReorder={handleReorder}
              onDragStateChange={setDragging}
              renderItem={(item, { dragHandle, isActive }) => (
                <View
                  style={[
                    styles.exerciseCard,
                    styles.exerciseCardEditing,
                    { backgroundColor: colors.surface },
                    isActive && { borderColor: colors.primary, borderWidth: 1.5 },
                  ]}
                >
                  <ExerciseInfo exercise={item} />
                  <CardActionButton
                    icon="✎"
                    label={`Editar ${item.name}`}
                    onPress={() => setExerciseForm({ exercise: item })}
                  />
                  <CardActionButton
                    icon="🗑"
                    label={`Eliminar ${item.name}`}
                    danger
                    onPress={() => setDeletingExercise(item)}
                  />
                  {dragHandle}
                </View>
              )}
            />
            <AddButton label="Añadir ejercicio" onPress={() => setExerciseForm({ exercise: null })} />
          </>
        ) : (
          exercises?.map((item) => (
            <View
              key={item.id}
              style={[styles.exerciseCard, styles.exerciseCardSpacing, { backgroundColor: colors.surface }]}
            >
              <ExerciseInfo exercise={item} />
              <HapticButton
                style={[styles.historyButton, { borderColor: colors.border }]}
                onPress={() =>
                  navigation.navigate("ExerciseHistory", {
                    exerciseId: item.id,
                    exerciseName: item.name,
                  })
                }
              >
                <Text style={[styles.historyButtonText, { color: colors.primary }]}>Historial</Text>
              </HapticButton>
            </View>
          ))
        )}
      </ScrollView>

      {!editing && (
        <View
          style={[
            styles.bottomSection,
            {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
            },
          ]}
        >
          <View style={styles.startButtonWrapper}>
            <HapticButton
              style={[styles.startButton, { backgroundColor: exercises?.length ? colors.primary : colors.disabled }]}
              disabled={!exercises?.length}
              onPress={() => {
                if (activeWorkout.isActive) {
                  setShowActiveWarning(true)
                } else {
                  navigation.navigate("WorkoutOngoing", { dayId: route.params.dayId })
                }
              }}
            >
              <Text style={styles.startButtonText}>Comenzar</Text>
            </HapticButton>
          </View>
        </View>
      )}

      <Modal
        visible={showActiveWarning}
        transparent
        animationType="fade"
        onRequestClose={() => setShowActiveWarning(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowActiveWarning(false)}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Entrenamiento en curso
            </Text>
            <Text style={[styles.modalMessage, { color: colors.textSecondary }]}>
              Ya hay un entrenamiento activo. Si empiezas uno nuevo, el anterior se perderá sin guardarse.
            </Text>
            <View style={styles.modalActions}>
              <HapticButton
                style={[styles.modalButton, { backgroundColor: colors.backgroundSecondary }]}
                onPress={() => setShowActiveWarning(false)}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Seguir actual</Text>
              </HapticButton>
              <HapticButton
                style={[styles.modalButton, { backgroundColor: colors.danger }]}
                onPress={async () => {
                  if (activeWorkout.sessionData) {
                    await deleteSession(activeWorkout.sessionData.sessionId)
                  }
                  activeWorkout.discardWorkout()
                  setShowActiveWarning(false)
                  navigation.navigate("WorkoutOngoing", { dayId: route.params.dayId })
                }}
              >
                <Text style={[styles.modalButtonText, { color: "#fff" }]}>Empezar nuevo</Text>
              </HapticButton>
            </View>
          </View>
        </Pressable>
      </Modal>

      <InfoDialog
        visible={editBlocked}
        title="Entrenamiento en curso"
        message="Termina o cancela el entrenamiento de este día para poder editar sus ejercicios."
        onClose={() => setEditBlocked(false)}
      />

      <ConfirmDeleteDialog
        visible={deletingExercise !== null}
        title="Eliminar ejercicio"
        message={`¿Seguro que quieres eliminar "${deletingExercise?.name ?? ""}"? Se borrarán también sus series registradas en el historial. Esta acción no se puede deshacer.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingExercise(null)}
      />

      {exerciseForm && (
        <EditFieldsModal
          key={editingExercise?.id ?? "new"}
          visible
          title={editingExercise ? "Editar ejercicio" : "Nuevo ejercicio"}
          confirmText={editingExercise ? "Guardar" : "Añadir"}
          fields={[
            {
              key: "name",
              label: "Nombre",
              initialValue: editingExercise?.name ?? "",
              placeholder: "Press banca",
              validate: (v) => (v ? null : "El nombre es obligatorio"),
              suggestions: exerciseNames,
            },
            {
              key: "series",
              label: "Series",
              initialValue: editingExercise?.series ?? "",
              placeholder: "4",
              hint: "Número (4) o rango (3-4)",
              validate: validateSeries,
              keyboardType: "numbers-and-punctuation",
            },
            {
              key: "reps",
              label: "Repeticiones (opcional)",
              initialValue: editingExercise?.sets[0]?.reps ?? "",
              placeholder: "12",
              hint: "Fijo (12), rango (10-12) o pirámide (12,10,8,6)",
              validate: validateReps,
              keyboardType: "numbers-and-punctuation",
            },
          ]}
          onConfirm={handleExerciseSaved}
          onCancel={() => setExerciseForm(null)}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  subtitle: {
    fontSize: typography.body.fontSize,
    marginBottom: spacing.lg,
  },
  empty: {
    fontSize: typography.body.fontSize,
    textAlign: "center",
    marginVertical: spacing.xxl,
  },
  exerciseCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.lg,
    borderRadius: radii.lg,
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
  exerciseCardSpacing: {
    marginBottom: spacing.md,
  },
  exerciseCardEditing: {
    paddingRight: 0,
  },
  exerciseBody: { flex: 1 },
  exerciseName: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
  },
  exerciseMeta: {
    fontSize: typography.caption.fontSize,
    marginTop: spacing.xs,
  },
  historyButton: {
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  historyButtonText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: "600",
  },
  bottomSection: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
  },
  startButtonWrapper: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  startButton: {
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  startButtonText: {
    color: "#fff",
    fontSize: typography.h3.fontSize,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: spacing.lg,
  },
  modalContent: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.xl,
    width: "100%",
    maxWidth: 360,
  },
  modalTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: "700",
    marginBottom: spacing.sm,
  },
  modalMessage: {
    fontSize: typography.body.fontSize,
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  modalActions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  modalButton: {
    flex: 1,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  modalButtonText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: "600",
  },
})
