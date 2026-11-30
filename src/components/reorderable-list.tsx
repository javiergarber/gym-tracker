import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Animated, Platform, StyleSheet, Text, View } from "react-native"
import { Gesture, GestureDetector, type PanGesture } from "react-native-gesture-handler"
import * as Haptics from "expo-haptics"

import { useTheme } from "@/hooks/use-theme"

interface ItemState {
  /** Asa ≡ para arrastrar; la tarjeta decide dónde colocarla. */
  dragHandle: ReactNode
  /** true mientras este elemento se está arrastrando. */
  isActive: boolean
}

interface Props<T> {
  data: T[]
  keyExtractor: (item: T) => string
  renderItem: (item: T, state: ItemState) => ReactNode
  /** Se llama al soltar, solo si el orden ha cambiado. */
  onReorder: (data: T[]) => void
  /** Separación vertical entre elementos. */
  gap?: number
  /** Avisa al empezar y terminar un arrastre (p. ej. para bloquear el scroll). */
  onDragStateChange?: (dragging: boolean) => void
}

interface Drag {
  key: string
  keys: string[]
  from: number
  to: number
  translation: number
}

const SHIFT_DURATION = 150

/**
 * Lista vertical (sin virtualizar, para listas cortas) cuyos elementos se reordenan
 * arrastrando su asa. Durante el arrastre no se reordena nada: el elemento activo sigue
 * al dedo y los demás se desplazan para dejarle hueco. El nuevo orden se aplica al soltar.
 */
export default function ReorderableList<T>({ data, keyExtractor, renderItem, onReorder, gap = 0, onDragStateChange }: Props<T>) {
  const { colors } = useTheme()
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const offsets = useRef(new Map<string, Animated.Value>()).current
  const heights = useRef(new Map<string, number>()).current
  const gestures = useRef(new Map<string, PanGesture>()).current
  const drag = useRef<Drag | null>(null)
  /** Tras soltar con cambio de orden: dónde dejar el elemento activo cuando se pinte el nuevo orden. */
  const settle = useRef<{ key: string; residual: number } | null>(null)

  // Los gestos se crean una vez por elemento; leen siempre las props más recientes.
  const props = useRef({ data, keyExtractor, onReorder, onDragStateChange })
  props.current = { data, keyExtractor, onReorder, onDragStateChange }

  const offsetOf = (key: string) => {
    let value = offsets.get(key)
    if (!value) {
      value = new Animated.Value(0)
      offsets.set(key, value)
    }
    return value
  }
  const heightOf = (key: string) => heights.get(key) ?? 0

  // Ya pintado el nuevo orden, se quitan los desplazamientos sin que se vea un salto.
  useLayoutEffect(() => {
    const pending = settle.current
    if (!pending) return
    settle.current = null
    offsets.forEach((value) => value.setValue(0))
    const active = offsetOf(pending.key)
    active.setValue(pending.residual)
    Animated.spring(active, { toValue: 0, useNativeDriver: false, speed: 30, bounciness: 0 }).start(() =>
      setActiveKey(null),
    )
  }, [data])

  const start = (key: string) => {
    const keys = props.current.data.map(props.current.keyExtractor)
    const from = keys.indexOf(key)
    drag.current = { key, keys, from, to: from, translation: 0 }
    setActiveKey(key)
    props.current.onDragStateChange?.(true)
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  }

  const update = (translation: number) => {
    const d = drag.current
    if (!d) return
    d.translation = translation
    offsetOf(d.key).setValue(translation)

    // Posición de destino: se pasa a la siguiente casilla al sobrepasar la mitad del vecino.
    let to = d.from
    let passed = 0
    while (to < d.keys.length - 1 && translation - passed > heightOf(d.keys[to + 1]) / 2) {
      passed += heightOf(d.keys[to + 1])
      to++
    }
    while (to > 0 && translation - passed < -heightOf(d.keys[to - 1]) / 2) {
      passed -= heightOf(d.keys[to - 1])
      to--
    }
    if (to === d.to) return
    d.to = to
    if (Platform.OS !== "web") Haptics.selectionAsync()

    const activeHeight = heightOf(d.key)
    d.keys.forEach((key, i) => {
      if (key === d.key) return
      const shift = i > d.from && i <= to ? -activeHeight : i < d.from && i >= to ? activeHeight : 0
      Animated.timing(offsetOf(key), { toValue: shift, duration: SHIFT_DURATION, useNativeDriver: false }).start()
    })
  }

  const end = () => {
    const d = drag.current
    if (!d) return
    drag.current = null
    props.current.onDragStateChange?.(false)

    if (d.to === d.from) {
      Animated.spring(offsetOf(d.key), { toValue: 0, useNativeDriver: false, speed: 30, bounciness: 0 }).start(() =>
        setActiveKey(null),
      )
      return
    }

    // Distancia entre la casilla original y la nueva, para que el elemento no salte al reordenar.
    const [lo, hi] = d.to > d.from ? [d.from + 1, d.to] : [d.to, d.from - 1]
    let slot = 0
    for (let i = lo; i <= hi; i++) slot += heightOf(d.keys[i])
    if (d.to < d.from) slot = -slot
    settle.current = { key: d.key, residual: d.translation - slot }

    const items = [...props.current.data]
    const [moved] = items.splice(d.from, 1)
    items.splice(d.to, 0, moved)
    props.current.onReorder(items)
  }

  const gestureFor = (key: string) => {
    let gesture = gestures.get(key)
    if (!gesture) {
      gesture = Gesture.Pan()
        .runOnJS(true)
        .minDistance(0)
        .onStart(() => start(key))
        .onUpdate((e) => update(e.translationY))
        .onFinalize(() => end())
      gestures.set(key, gesture)
    }
    return gesture
  }

  return (
    <View>
      {data.map((item) => {
        const key = keyExtractor(item)
        const isActive = key === activeKey
        const dragHandle = (
          <GestureDetector gesture={gestureFor(key)}>
            <View style={styles.handle} accessibilityLabel="Arrastrar para reordenar">
              <Text style={[styles.handleIcon, { color: colors.textMuted }]}>≡</Text>
            </View>
          </GestureDetector>
        )
        return (
          <Animated.View
            key={key}
            onLayout={(e) => heights.set(key, e.nativeEvent.layout.height)}
            style={[{ paddingBottom: gap, transform: [{ translateY: offsetOf(key) }] }, isActive && styles.active]}
          >
            {renderItem(item, { dragHandle, isActive })}
          </Animated.View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  handle: {
    alignSelf: "stretch",
    justifyContent: "center",
    paddingHorizontal: 14,
    ...Platform.select({ web: { cursor: "grab", touchAction: "none" } as object, default: {} }),
  },
  handleIcon: {
    fontSize: 24,
    lineHeight: 26,
  },
  active: {
    zIndex: 10,
    elevation: 10,
    opacity: 0.95,
  },
})
