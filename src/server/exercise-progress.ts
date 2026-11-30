import { RIR_VALUES, isRirLabel } from "@/constants/rir"
import { DEFAULTS } from "@/constants/defaults"

/** Una serie registrada de un ejercicio, tal como la devuelve `getExerciseHistory`. */
export interface HistoryEntry {
  id: number
  sessionId: number
  setIndex: number
  weight: number
  rirLabel: string
  /** Repeticiones definidas en el CSV ("12", "10-12"...). */
  reps: string | null
  /** Fecha UTC de SQLite: "YYYY-MM-DD HH:MM:SS". */
  loggedAt: string
}

export interface ScoredSet extends HistoryEntry {
  date: Date
  /** Repeticiones objetivo de esta serie según el CSV (o `DEFAULTS.defaultReps` si no las indica). */
  repsValue: number
  /** Repeticiones de referencia del ejercicio (las de la 1ª serie) a las que se normaliza el peso. */
  refReps: number
  /** true si el CSV no indicaba repeticiones y se ha usado el valor por defecto. */
  repsAssumed: boolean
  /** Peso equivalente a hacer `refReps` repeticiones justas (Perfecta). */
  score: number | null
}

export interface DayGroup {
  key: string
  date: Date
  sets: ScoredSet[]
}

export interface WeekGroup {
  key: string
  /** Lunes de la semana (hora local, 00:00). */
  weekStart: Date
  /** Serie con mayor peso equivalente de la semana. */
  best: ScoredSet | null
  score: number | null
  days: DayGroup[]
}

/** "10-12" → 11, "12" → 12, "abc" → null */
function parseRepsItem(item: string): number | null {
  const nums = item.match(/\d+/g)?.map(Number)
  if (!nums?.length) return null
  return nums.length === 1 ? nums[0] : (nums[0] + nums[1]) / 2
}

/**
 * Repeticiones objetivo de la serie `setIndex` (1-based) según el CSV:
 * - "12" → 12 en todas las series
 * - "10-12" → 11 (punto medio del rango)
 * - "12,10,8,6" → pirámide: serie 1 → 12, serie 3 → 8; series de más → la última (6)
 */
export function parseReps(reps: string | null | undefined, setIndex = 1): number | null {
  if (!reps?.trim()) return null
  let items = reps.split(/[,;/]/).map((s) => s.trim()).filter(Boolean)
  // "12-10-8" con más de dos números también es una pirámide, no un rango.
  if (items.length === 1 && (items[0].match(/\d+/g)?.length ?? 0) > 2) {
    items = items[0].split("-")
  }
  if (!items.length) return null
  return parseRepsItem(items[Math.min(Math.max(setIndex, 1), items.length) - 1])
}

function round1(value: number): number {
  return Math.round(value * 10) / 10
}

function repsToFailure(reps: number, rirLabel: string): number {
  const rir = isRirLabel(rirLabel) ? RIR_VALUES[rirLabel] : 0
  return Math.max(0, reps + rir)
}

/** Epley: peso × (1 + (reps + RIR) / 30). Devuelve null si no hay datos suficientes. */
export function estimate1RM(weight: number, reps: number | null, rirLabel: string): number | null {
  if (reps == null || weight <= 0) return null
  return round1(weight * (1 + repsToFailure(reps, rirLabel) / 30))
}

/**
 * Peso equivalente a hacer `refReps` repeticiones justas (Perfecta), según Epley:
 * peso × (1 + (reps + RIR) / 30) / (1 + refReps / 30).
 * Con reps = refReps y "Perfecta" devuelve el propio peso; con RIR sale algo más y con "fallo" algo menos.
 */
export function equivalentWeight(
  weight: number,
  reps: number | null,
  rirLabel: string,
  refReps: number | null = reps,
): number | null {
  if (reps == null || refReps == null || weight <= 0) return null
  return round1((weight * (1 + repsToFailure(reps, rirLabel) / 30)) / (1 + refReps / 30))
}

/** Las fechas de SQLite `datetime('now')` están en UTC y sin zona. */
export function parseSqliteDate(value: string): Date {
  const iso = value.includes("T") ? value : value.replace(" ", "T")
  return new Date(/Z|[+-]\d{2}:?\d{2}$/.test(iso) ? iso : `${iso}Z`)
}

function startOfWeek(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

function localDayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${m}-${d}`
}

/** Agrupa las series por semana (lunes a domingo) y día, en orden cronológico ascendente. */
export function groupByWeek(entries: HistoryEntry[]): WeekGroup[] {
  const scored: ScoredSet[] = entries
    .map((entry) => {
      const parsedReps = parseReps(entry.reps, entry.setIndex)
      const repsValue = parsedReps ?? DEFAULTS.defaultReps
      const refReps = parseReps(entry.reps, 1) ?? DEFAULTS.defaultReps
      return {
        ...entry,
        date: parseSqliteDate(entry.loggedAt),
        repsValue,
        refReps,
        repsAssumed: parsedReps == null,
        score: equivalentWeight(entry.weight, repsValue, entry.rirLabel, refReps),
      }
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime() || a.setIndex - b.setIndex)

  const weeks = new Map<string, WeekGroup>()

  for (const set of scored) {
    const weekStart = startOfWeek(set.date)
    const weekKey = localDayKey(weekStart)
    let week = weeks.get(weekKey)
    if (!week) {
      week = { key: weekKey, weekStart, best: null, score: null, days: [] }
      weeks.set(weekKey, week)
    }

    const dayKey = localDayKey(set.date)
    let day = week.days.find((d) => d.key === dayKey)
    if (!day) {
      day = { key: dayKey, date: set.date, sets: [] }
      week.days.push(day)
    }
    day.sets.push(set)

    if (set.score != null && (week.score == null || set.score > week.score)) {
      week.score = set.score
      week.best = set
    }
  }

  return [...weeks.values()]
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
const WEEKDAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"]

/** "03/11" */
export function formatShortDate(date: Date): string {
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`
}

/** "lun 3 nov" */
export function formatDayLabel(date: Date): string {
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`
}

/** "3 nov 2026" */
export function formatLongDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

/** 60 → "60", 62.5 → "62,5", 87.25 → "87,25" */
export function formatKg(value: number): string {
  return String(Math.round(value * 100) / 100).replace(".", ",")
}

/** "+3", "−1,5", "0" */
export function formatDelta(value: number): string {
  const rounded = Math.round(value * 10) / 10
  if (rounded === 0) return "0"
  return `${rounded > 0 ? "+" : "−"}${formatKg(Math.abs(rounded))}`
}
