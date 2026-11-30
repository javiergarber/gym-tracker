import { useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native"
import { LineChart } from "react-native-gifted-charts"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"

import { useTheme } from "@/hooks/use-theme"
import { spacing, typography, radii } from "@/constants/tokens"
import { RIR_DISPLAY, RIR_VALUES, getRirColor, isRirLabel } from "@/constants/rir"
import { DEFAULTS } from "@/constants/defaults"
import { getExerciseHistory } from "@/server/database"
import {
  formatDayLabel,
  formatDelta,
  formatKg,
  formatLongDate,
  formatShortDate,
  groupByWeek,
  type ScoredSet,
  type WeekGroup,
} from "@/server/exercise-progress"
import HapticButton from "@/components/haptic-button"
import MiniWorkoutBar from "@/components/mini-workout-bar"
import type { RootStackParamList } from "@/app/navigator.types"

type Props = NativeStackScreenProps<RootStackParamList, "ExerciseHistory">

const CHART_HEIGHT = 180
const Y_LABEL_WIDTH = 36
const MIN_POINT_SPACING = 40
const CHART_RIGHT_MARGIN = 24

/** Eje Y "bonito": paso redondo y origen por debajo del mínimo para que se aprecien los cambios. */
function computeYAxis(values: number[]) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  // Pasos enteros (1, 2, 5, 10, 20…): la librería redondea las etiquetas del eje a enteros.
  const rawStep = Math.max((max - min) / 4, 1)
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const step = [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= rawStep) ?? 10 * magnitude
  const offset = Math.max(0, Math.floor(min / step) * step - step)
  const top = Math.ceil(max / step) * step + step
  const sections = Math.round((top - offset) / step)
  return { offset, step, sections, maxValue: top - offset }
}

function rirLabelText(label: string) {
  return isRirLabel(label) ? RIR_DISPLAY[label] : label
}

export default function ExerciseHistoryScreen({ route, navigation }: Props) {
  const { exerciseId, exerciseName } = route.params
  const { colors } = useTheme()
  const { width: windowWidth } = useWindowDimensions()
  const [weeks, setWeeks] = useState<WeekGroup[] | null>(null)
  const [selectedIndex, setSelectedIndex] = useState(-1)

  useEffect(() => {
    navigation.setOptions({ title: exerciseName })
  }, [exerciseName])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const entries = await getExerciseHistory(exerciseId)
      if (cancelled) return
      const grouped = groupByWeek(entries)
      setWeeks(grouped)
      setSelectedIndex(grouped.filter((w) => w.score != null).length - 1)
    })()
    return () => {
      cancelled = true
    }
  }, [exerciseId])

  // Solo las semanas con peso equivalente calculable (reps conocidas) van a la gráfica.
  const chartWeeks = useMemo(() => (weeks ?? []).filter((w) => w.score != null), [weeks])

  const chartWidth = Math.min(windowWidth, 720) - spacing.lg * 4 - Y_LABEL_WIDTH
  // Reparte los puntos en el ancho disponible; si no caben con un mínimo legible, la gráfica hace scroll.
  // El margen extra compensa el espacio que la librería reserva a la derecha del último punto.
  const fitSpacing =
    chartWeeks.length > 1
      ? (chartWidth - spacing.xl * 2 - CHART_RIGHT_MARGIN) / (chartWeeks.length - 1)
      : MIN_POINT_SPACING
  const needsScroll = fitSpacing < MIN_POINT_SPACING
  const pointSpacing = needsScroll ? MIN_POINT_SPACING : fitSpacing

  const yAxis = useMemo(
    () => (chartWeeks.length ? computeYAxis(chartWeeks.map((w) => w.score!)) : null),
    [chartWeeks],
  )

  const chartData = useMemo(
    () =>
      chartWeeks.map((w) => ({
        value: w.score!,
        label: formatShortDate(w.weekStart),
      })),
    [chartWeeks],
  )

  if (weeks === null) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    )
  }

  if (weeks.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <MiniWorkoutBar />
        <View style={styles.centered}>
          <Text style={styles.emptyEmoji}>📈</Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Aún no hay historial para este ejercicio
          </Text>
        </View>
      </View>
    )
  }

  const last = chartWeeks[chartWeeks.length - 1]
  const prev = chartWeeks[chartWeeks.length - 2]
  const first = chartWeeks[0]
  const selected = chartWeeks[selectedIndex] ?? null

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MiniWorkoutBar style={{ marginBottom: spacing.sm }} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {last && (
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <Text style={[styles.cardLabel, { color: colors.textTertiary }]}>PESO EQUIVALENTE · ÚLTIMA SEMANA</Text>
            <Text style={[styles.bigValue, { color: colors.text }]}>
              {formatKg(last.score!)} <Text style={[styles.bigUnit, { color: colors.textMuted }]}>kg</Text>
            </Text>
            {last.best && (
              <Text style={[styles.bigHint, { color: colors.textMuted }]}>
                a {formatKg(last.best.refReps)} repeticiones justas (Perfecta)
                {last.best.repsAssumed ? " · el CSV no indica repeticiones, se suponen estas" : ""}
              </Text>
            )}
            <View style={styles.deltaRow}>
              {prev && (
                <DeltaPill
                  label={`vs semana del ${formatShortDate(prev.weekStart)} (${formatKg(prev.score!)} kg)`}
                  value={last.score! - prev.score!}
                />
              )}
              {chartWeeks.length > 2 && (
                <DeltaPill
                  label={`desde el ${formatShortDate(first.weekStart)} (${formatKg(first.score!)} kg)`}
                  value={last.score! - first.score!}
                />
              )}
            </View>
          </View>
        )}

        {yAxis && (
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <Text style={[styles.cardLabel, { color: colors.textTertiary }]}>PROGRESIÓN SEMANAL (KG)</Text>
            <View style={styles.chartWrapper}>
              <LineChart
                data={chartData}
                width={chartWidth}
                height={CHART_HEIGHT}
                spacing={pointSpacing}
                initialSpacing={spacing.xl}
                endSpacing={spacing.xl}
                yAxisOffset={yAxis.offset}
                maxValue={yAxis.maxValue}
                stepValue={yAxis.step}
                noOfSections={yAxis.sections}
                yAxisLabelWidth={Y_LABEL_WIDTH}
                formatYLabel={(label: string) => formatKg(Number(label))}
                color={colors.primary}
                thickness={3}
                curved
                areaChart
                startFillColor={colors.primary}
                endFillColor={colors.primary}
                startOpacity={0.3}
                endOpacity={0.02}
                dataPointsColor={colors.primary}
                dataPointsRadius={5}
                focusEnabled
                focusedDataPointIndex={selectedIndex}
                focusedDataPointColor={colors.success}
                focusedDataPointRadius={7}
                showStripOnFocus
                stripColor={colors.textMuted}
                stripWidth={1}
                unFocusOnPressOut={false}
                onFocus={(_item: unknown, index: number) => setSelectedIndex(index)}
                rulesColor={colors.border}
                rulesType="solid"
                yAxisColor="transparent"
                xAxisColor={colors.border}
                yAxisTextStyle={[styles.axisText, { color: colors.textMuted }]}
                xAxisLabelTextStyle={[styles.axisText, { color: colors.textMuted }]}
                scrollToEnd={needsScroll}
                disableScroll={!needsScroll}
              />
            </View>

            {selected?.best && (
              <View style={[styles.selectedBox, { borderColor: colors.border }]}>
                <Text style={[styles.selectedTitle, { color: colors.textSecondary }]}>
                  Semana del {formatShortDate(selected.weekStart)} · mejor serie
                </Text>
                <View style={styles.selectedRow}>
                  <Text style={[styles.selectedSet, { color: colors.text }]}>
                    {formatKg(selected.best.weight)} kg × {formatKg(selected.best.repsValue)}
                    {selected.best.repsAssumed ? "*" : ""}
                  </Text>
                  <RirBadge label={selected.best.rirLabel} />
                  <Text style={[styles.selectedE1rm, { color: colors.primary }]}>
                    → {formatKg(selected.score!)} kg
                  </Text>
                </View>
                <Text style={[styles.selectedDate, { color: colors.textMuted }]}>
                  {formatLongDate(selected.best.date)}
                </Text>
              </View>
            )}

            {chartWeeks.length === 1 && (
              <Text style={[styles.hint, { color: colors.textMuted }]}>
                Con una semana más de registros podrás ver la progresión.
              </Text>
            )}
          </View>
        )}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Semanas</Text>
        {[...weeks].reverse().map((week) => {
          const chartIndex = chartWeeks.indexOf(week)
          const prevWeek = chartIndex > 0 ? chartWeeks[chartIndex - 1] : null
          const isSelected = chartIndex >= 0 && chartIndex === selectedIndex
          return (
            <HapticButton
              key={week.key}
              style={[
                styles.card,
                styles.weekCard,
                { backgroundColor: colors.surface, borderColor: isSelected ? colors.primary : "transparent" },
              ]}
              onPress={() => chartIndex >= 0 && setSelectedIndex(chartIndex)}
            >
              <View style={styles.weekHeader}>
                <Text style={[styles.weekTitle, { color: colors.text }]}>
                  Semana del {formatShortDate(week.weekStart)}
                </Text>
                {week.score != null && (
                  <View style={styles.weekValue}>
                    <Text style={[styles.weekE1rm, { color: colors.primary }]}>{formatKg(week.score)} kg</Text>
                    {prevWeek && <DeltaText value={week.score - prevWeek.score!} />}
                  </View>
                )}
              </View>
              {[...week.days].reverse().map((day) => (
                <View key={day.key} style={styles.dayBlock}>
                  <Text style={[styles.dayLabel, { color: colors.textTertiary }]}>{formatDayLabel(day.date)}</Text>
                  <View style={styles.setsWrap}>
                    {day.sets.map((set, i) => (
                      <SetChip key={set.id} set={set} index={i} isBest={set === week.best} />
                    ))}
                  </View>
                </View>
              ))}
            </HapticButton>
          )
        })}

        <Text style={[styles.footnote, { color: colors.textMuted }]}>
          Peso equivalente: el peso que moverías haciendo justo las repeticiones del CSV (Perfecta). Una serie
          Perfecta cuenta su peso tal cual; con repeticiones en reserva cuenta algo más y al fallo algo menos.
          Fórmula: peso × (1 + (reps + RIR) / 30) / (1 + reps / 30), con RIR:{" "}
          {Object.entries(RIR_VALUES)
            .map(([label, value]) => `${rirLabelText(label)} ${formatDelta(value)}`)
            .join(" · ")}
          . Si el CSV no indica repeticiones se suponen {DEFAULTS.defaultReps} (marcadas con *). ★ = mejor serie de la
          semana.
        </Text>
      </ScrollView>
    </View>
  )
}

function DeltaPill({ label, value }: { label: string; value: number }) {
  const { colors } = useTheme()
  const delta = Math.round(value * 10) / 10
  const color = delta > 0 ? colors.success : delta < 0 ? colors.danger : colors.textSecondary
  return (
    <View style={[styles.deltaPill, { backgroundColor: colors.backgroundSecondary }]}>
      <Text style={[styles.deltaValue, { color }]}>
        {delta > 0 ? `▲ ${formatDelta(delta)} kg` : delta < 0 ? `▼ ${formatDelta(delta)} kg` : "= Igual"}
      </Text>
      <Text style={[styles.deltaLabel, { color: colors.textTertiary }]}>{label}</Text>
    </View>
  )
}

function DeltaText({ value }: { value: number }) {
  const { colors } = useTheme()
  const delta = Math.round(value * 10) / 10
  const color = delta > 0 ? colors.success : delta < 0 ? colors.danger : colors.textTertiary
  return <Text style={[styles.deltaSmall, { color }]}>{delta === 0 ? "=" : formatDelta(delta)}</Text>
}

function RirBadge({ label }: { label: string }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.rirBadge, { backgroundColor: getRirColor(label, colors.primary) }]}>
      <Text style={styles.rirBadgeText}>{rirLabelText(label)}</Text>
    </View>
  )
}

function SetChip({ set, index, isBest }: { set: ScoredSet; index: number; isBest: boolean }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.setChip, { backgroundColor: colors.backgroundSecondary }]}>
      <Text style={[styles.setIndex, { color: colors.textMuted }]}>#{index + 1}</Text>
      <Text style={[styles.setWeight, { color: colors.text }]}>
        {formatKg(set.weight)} kg{isBest ? " ★" : ""}
      </Text>
      <View style={[styles.rirDot, { backgroundColor: getRirColor(set.rirLabel, colors.primary) }]} />
      <Text style={[styles.setRir, { color: colors.textSecondary }]}>{rirLabelText(set.rirLabel)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.xxl },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl * 2,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  emptyEmoji: { fontSize: 40, marginBottom: spacing.md },
  emptyText: { fontSize: typography.body.fontSize, textAlign: "center" },
  card: {
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...Platform.select({
      web: { boxShadow: "0 2px 6px rgba(0,0,0,0.07)" },
      default: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 6,
        elevation: 3,
      },
    }),
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1.2,
    marginBottom: spacing.sm,
  },
  bigValue: {
    fontSize: 40,
    fontFamily: "Roboto_700Bold",
    fontVariant: ["tabular-nums"],
  },
  bigUnit: { fontSize: typography.h3.fontSize, fontWeight: "400" },
  bigHint: { fontSize: typography.captionSmall.fontSize },
  deltaRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.sm },
  deltaPill: {
    borderRadius: radii.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  deltaValue: { fontSize: typography.caption.fontSize, fontWeight: "700" },
  deltaLabel: { fontSize: 12 },
  chartWrapper: { marginLeft: -spacing.sm, overflow: "hidden" },
  axisText: { fontSize: 11 },
  selectedBox: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  selectedTitle: { fontSize: typography.captionSmall.fontSize, marginBottom: spacing.xs },
  selectedRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: spacing.sm },
  selectedSet: { fontSize: typography.h3.fontSize, fontWeight: "700" },
  selectedE1rm: { fontSize: typography.h3.fontSize, fontWeight: "700" },
  selectedDate: { fontSize: 12, marginTop: spacing.xs },
  hint: { fontSize: typography.captionSmall.fontSize, marginTop: spacing.md, textAlign: "center" },
  sectionTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  weekCard: { borderWidth: 1.5 },
  weekHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  weekTitle: { fontSize: typography.h3.fontSize, fontWeight: typography.h3.fontWeight },
  weekValue: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm },
  weekE1rm: { fontSize: typography.h3.fontSize, fontWeight: "700" },
  deltaSmall: { fontSize: typography.captionSmall.fontSize, fontWeight: "600" },
  dayBlock: { marginTop: spacing.sm },
  dayLabel: {
    fontSize: typography.captionSmall.fontSize,
    fontWeight: "600",
    textTransform: "capitalize",
    marginBottom: spacing.xs,
  },
  setsWrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  setChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radii.sm,
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
  },
  setIndex: { fontSize: 12 },
  setWeight: { fontSize: typography.caption.fontSize, fontWeight: "600", fontVariant: ["tabular-nums"] },
  rirDot: { width: 8, height: 8, borderRadius: 4 },
  setRir: { fontSize: 12 },
  rirBadge: { borderRadius: radii.sm, paddingVertical: 2, paddingHorizontal: spacing.sm },
  rirBadgeText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  footnote: { fontSize: 12, lineHeight: 17, marginTop: spacing.lg },
})
