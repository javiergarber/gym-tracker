import { useCallback, useRef, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native"
import * as DocumentPicker from "expo-document-picker"
import { readAsStringAsync } from "expo-file-system/legacy"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"

import { createWorkout, duplicateWorkout, importWorkout } from "@/server/database"
import { parseCSV } from "@/server/database/csv-parser"
import type { CSVParseError } from "@/server/database/csv-parser"
import type { RootStackParamList } from "@/app/navigator.types"
import type { Workout } from "@/constants/types"
import { useDatabase } from "@/hooks/use-database"
import { useTheme } from "@/hooks/use-theme"
import { spacing, typography, radii } from "@/constants/tokens"
import HapticButton from "@/components/haptic-button"
import MiniWorkoutBar from "@/components/mini-workout-bar"
import NewWorkoutDialog from "@/components/new-workout-dialog"
import RenameWorkoutModal from "@/components/rename-workout-modal"
import ConfirmDeleteDialog from "@/components/confirm-delete-dialog"
import EditFieldsModal from "@/components/edit-fields-modal"
import WorkoutCard from "@/components/workout-card"

type Props = NativeStackScreenProps<RootStackParamList, "Home">

export default function Home({ navigation }: Props) {
  const [importing, setImporting] = useState(false)
  useWindowDimensions()
  const [showDialog, setShowDialog] = useState(false)
  const [renameTarget, setRenameTarget] = useState<Workout | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Workout | null>(null)
  const [duplicateTarget, setDuplicateTarget] = useState<Workout | null>(null)
  const { workouts, onRefresh, renameWorkout: renameDb, deleteWorkout: deleteDb } = useDatabase()
  const { colors } = useTheme()

  const handleNewWorkout = () => {
    setShowDialog(true)
  }

  // Rutina vacía: se crea y se abre directamente para añadirle días.
  const handleCreateEmpty = async (name: string) => {
    setShowDialog(false)
    try {
      const workoutId = await createWorkout(name)
      await onRefresh()
      navigation.navigate("WorkoutDetail", { workoutId })
    } catch (e) {
      Alert.alert("Error", "No se pudo crear el entrenamiento")
      console.error(e)
    }
  }

  const handleDialogConfirm = async (name: string) => {
    setShowDialog(false)
    // iOS ignora en silencio el selector de archivos si se presenta mientras
    // el Modal del diálogo aún se está cerrando: esperamos a que termine.
    if (Platform.OS === "ios") {
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
    setImporting(true)

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "text/csv",
        copyToCacheDirectory: true,
      })

      if (result.canceled) {
        setImporting(false)
        return
      }

      const file = result.assets[0]
      if (!file.uri) {
        setImporting(false)
        Alert.alert("Error", "No se pudo leer el archivo seleccionado")
        return
      }

      const content = Platform.OS === "web"
        ? await fetch(file.uri).then((r) => r.text())
        : await readAsStringAsync(file.uri)
      const parsed = parseCSV(content)
      await importWorkout(name, parsed)
      await onRefresh()

      Alert.alert("Éxito", `Entrenamiento "${name}" importado correctamente`)
    } catch (e: unknown) {
      const err = e as CSVParseError | Error
      Alert.alert("Error", err.message || "Ocurrió un error al importar el archivo")
      console.error(e)
    } finally {
      setImporting(false)
    }
  }

  const handleRename = useCallback((workout: Workout) => {
    setRenameTarget(workout)
  }, [])

  const handleDelete = useCallback((workout: Workout) => {
    setDeleteTarget(workout)
  }, [])

  const handleRenameConfirm = useCallback(async (name: string) => {
    if (!renameTarget) return
    try {
      await renameDb(renameTarget.id, name)
      setRenameTarget(null)
      await onRefresh()
    } catch (e) {
      Alert.alert("Error", "No se pudo renombrar el entrenamiento")
      console.error(e)
    }
  }, [renameTarget, renameDb, onRefresh])

  const handleDuplicateConfirm = useCallback(async (values: Record<string, string>) => {
    if (!duplicateTarget) return
    try {
      await duplicateWorkout(duplicateTarget.id, values.name)
      setDuplicateTarget(null)
      await onRefresh()
    } catch (e) {
      Alert.alert("Error", "No se pudo duplicar el entrenamiento")
      console.error(e)
    }
  }, [duplicateTarget, onRefresh])

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return
    try {
      await deleteDb(deleteTarget.id)
      setDeleteTarget(null)
      await onRefresh()
    } catch (e) {
      Alert.alert("Error", "No se pudo eliminar el entrenamiento")
      console.error(e)
    }
  }, [deleteTarget, deleteDb, onRefresh])

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.inner}>
        <View style={[styles.header, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.text }]}>Mis entrenamientos</Text>
          <HapticButton
            style={styles.settingsBtn}
            onPress={() => navigation.navigate("Settings")}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </HapticButton>
        </View>

        <MiniWorkoutBar />

        <View style={styles.contentArea}>
          {workouts.length === 0 ? (
            <View style={styles.empty}>
              <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>No hay entrenamientos todavía</Text>
              <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>¡Crea uno!</Text>
              <HapticButton style={[styles.emptyBtn, { backgroundColor: colors.primary }]} onPress={handleNewWorkout}>
                <Text style={[styles.emptyBtnText, { color: colors.surface }]}>Nuevo entrenamiento</Text>
              </HapticButton>
            </View>
          ) : (
            <FlatList
              data={workouts}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.list}
              renderItem={({ item }) => (
                <WorkoutCard
                  workout={item}
                  onPress={() => navigation.navigate("WorkoutDetail", { workoutId: item.id })}
                  onRename={() => handleRename(item)}
                  onDuplicate={() => setDuplicateTarget(item)}
                  onDelete={() => handleDelete(item)}
                />
              )}
            />
          )}
        </View>

        {workouts.length > 0 && (
          <HapticButton
            style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.shadowPrimary }, importing && { backgroundColor: colors.disabled, shadowColor: colors.disabled }]
            }
            onPress={handleNewWorkout}
            disabled={importing}
          >
            <Text style={[styles.fabText, { color: colors.surface }]}>+</Text>
          </HapticButton>
        )}

        {importing && (
          <View style={[styles.importingOverlay, { backgroundColor: colors.overlayDark }]}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={[styles.importingText, { color: colors.surface }]}>Importando entrenamiento...</Text>
          </View>
        )}

        <NewWorkoutDialog
          visible={showDialog}
          onCreateEmpty={handleCreateEmpty}
          onImport={handleDialogConfirm}
          onCancel={() => setShowDialog(false)}
        />

        <RenameWorkoutModal
          visible={renameTarget !== null}
          initialName={renameTarget?.name ?? ""}
          onConfirm={handleRenameConfirm}
          onCancel={() => setRenameTarget(null)}
        />

        {duplicateTarget && (
          <EditFieldsModal
            key={duplicateTarget.id}
            visible
            title="Duplicar entrenamiento"
            confirmText="Duplicar"
            requireChanges={false}
            fields={[
              {
                key: "name",
                label: "Nombre de la copia",
                initialValue: `${duplicateTarget.name} (copia)`,
                hint: "Se copian los días y ejercicios. El historial se comparte por nombre de ejercicio",
                validate: (v) => (v ? null : "El nombre es obligatorio"),
              },
            ]}
            onConfirm={handleDuplicateConfirm}
            onCancel={() => setDuplicateTarget(null)}
          />
        )}

        <ConfirmDeleteDialog
          visible={deleteTarget !== null}
          title="Eliminar entrenamiento"
          message={`¿Estás seguro de que quieres eliminar "${deleteTarget?.name ?? ""}"? Esta acción no se puede deshacer.`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      </View>
    </View>
  )
}

const POS = Platform.select({ web: "fixed", default: "absolute" }) as any
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: Platform.OS === "web" ? "center" : undefined,
  },
  inner: {
    flex: 1,
    width: "100%",
    maxWidth: Platform.OS === "web" ? 800 : undefined,
  },
  contentArea: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.xl,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  title: {
    fontSize: typography.h1.fontSize,
    fontWeight: typography.h1.fontWeight,
  },
  settingsBtn: {
    padding: spacing.sm,
  },
  settingsIcon: {
    fontSize: 24,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: typography.bodySmall.fontSize,
    textAlign: "center",
    marginBottom: spacing.xl,
  },
  emptyBtn: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: radii.sm,
  },
  emptyBtnText: {
    fontSize: 16,
    fontWeight: "600",
  },
  list: {
    padding: spacing.lg,
  },
  fab: {
    position: POS,
    bottom: spacing.xxxl,
    right: spacing.xxl,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    fontSize: typography.fab.fontSize,
    lineHeight: 30,
  },
  importingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  importingText: {
    marginTop: spacing.md,
    fontSize: typography.body.fontSize,
    fontWeight: "500",
  },
})
