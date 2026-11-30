import { Asset } from "expo-asset"
import { Platform } from "react-native"

import { importWorkout, clearAllData, getDb } from "."
import { parseCSV } from "./csv-parser"

export async function seedDatabase(): Promise<void> {
  if (!__DEV__) return

  try {
    await clearAllData()

    const asset = Asset.fromModule(require("../../../assets/workout.csv"))
    await asset.downloadAsync()
    const uri = asset.localUri!

    let csvContent: string
    if (Platform.OS === "web") {
      const response = await fetch(uri)
      csvContent = await response.text()
    } else {
      const { readAsStringAsync } = require("expo-file-system/legacy")
      csvContent = await readAsStringAsync(uri)
    }

    const parsed = parseCSV(csvContent)
    const workoutId = await importWorkout("Rutina de prueba", parsed)
    await seedSessionHistory(workoutId)
  } catch (e) {
    console.warn("No se pudo sembrar la base de datos:", e)
  }
}

const SEED_WEEKS = 6
/** Día de la semana (0 = lunes) en que se entrena cada día de la rutina: Lunes, Martes, Jueves, Viernes… */
const SEED_WEEKDAYS = [0, 1, 3, 4, 5, 2, 6]
/** De más duro a más fácil. */
const SEED_RIR_LEVELS = ["fallo", "perfecta", "rir1-2", "rir3+"]

/** Fecha en el formato UTC de SQLite `datetime('now')`. */
function toSqliteDate(date: Date): string {
  return date.toISOString().slice(0, 19).replace("T", " ")
}

/** Pseudoaleatorio determinista: mismos datos de ejemplo en cada ejecución. */
function seedNoise(...values: number[]): number {
  let h = 2166136261
  for (const v of values) h = Math.imul(h ^ v, 16777619)
  return ((h >>> 0) % 1000) / 1000
}

/**
 * Sesiones completadas de las últimas semanas en todos los días de la rutina, para probar el historial.
 * Cada ejercicio sigue un patrón distinto: sube peso cada 2 semanas, cada 3 semanas,
 * o se estanca en peso pero va mejorando el RIR. Hay alguna semana mala para que se vean bajadas.
 */
async function seedSessionHistory(workoutId: number): Promise<void> {
  const db = getDb()
  if (!db) return

  const days = await db.getAllAsync<{ id: number }>(
    "SELECT id FROM days WHERE workout_id = ? ORDER BY sort_order",
    workoutId
  )

  const now = new Date()
  const thisMonday = new Date(now)
  thisMonday.setHours(0, 0, 0, 0)
  thisMonday.setDate(thisMonday.getDate() - ((thisMonday.getDay() + 6) % 7))

  await db.withTransactionAsync(async () => {
    for (let dayIdx = 0; dayIdx < days.length; dayIdx++) {
      const day = days[dayIdx]
      const exercises = await db.getAllAsync<{ id: number; setCount: number }>(
        `SELECT e.id, (SELECT COUNT(*) FROM sets s WHERE s.exercise_id = e.id) AS setCount
         FROM exercises e WHERE e.day_id = ? ORDER BY e.sort_order`,
        day.id
      )

      for (let week = 0; week < SEED_WEEKS; week++) {
        const start = new Date(thisMonday)
        start.setDate(start.getDate() - (SEED_WEEKS - week) * 7 + SEED_WEEKDAYS[dayIdx % SEED_WEEKDAYS.length])
        start.setHours(18, 30, 0, 0)
        if (start > now) continue

        const session = await db.runAsync(
          "INSERT INTO workout_sessions (day_id, started_at, ended_at, completed) VALUES (?, ?, ?, 1)",
          day.id,
          toSqliteDate(start),
          toSqliteDate(new Date(start.getTime() + 70 * 60 * 1000))
        )

        // Una semana mala por día de rutina: peor RIR en todo.
        const badWeek = week === 2 + (dayIdx % 3)

        for (let exIdx = 0; exIdx < exercises.length; exIdx++) {
          const pattern = (exIdx + dayIdx) % 3
          const base = 15 + Math.floor(seedNoise(dayIdx, exIdx) * 8) * 5
          const increments = pattern === 0 ? Math.floor(week / 2) : pattern === 1 ? Math.floor(week / 3) : 0
          const weight = base + increments * 2.5
          const setCount = Math.min(Math.max(exercises[exIdx].setCount, 3), 4)

          for (let setIndex = 1; setIndex <= setCount; setIndex++) {
            // Las series finales cuestan más; el patrón "estancado" mejora el RIR con las semanas.
            const level =
              2.2 -
              (setIndex - 1) * 0.6 +
              (pattern === 2 ? week * 0.25 : 0) -
              (badWeek ? 1.2 : 0) +
              (seedNoise(dayIdx, exIdx, week, setIndex) - 0.5) * 1.4
            const rir = SEED_RIR_LEVELS[Math.min(3, Math.max(0, Math.round(level)))]
            const loggedAt = new Date(start.getTime() + (exIdx * 12 + setIndex * 3) * 60 * 1000)

            await db.runAsync(
              "INSERT INTO session_sets (session_id, exercise_id, set_index, weight, rir_label, logged_at) VALUES (?, ?, ?, ?, ?, ?)",
              session.lastInsertRowId,
              exercises[exIdx].id,
              setIndex,
              weight,
              rir,
              toSqliteDate(loggedAt)
            )
          }
        }
      }
    }
  })
}
