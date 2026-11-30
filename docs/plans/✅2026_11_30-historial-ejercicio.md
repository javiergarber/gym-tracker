# Feature: Historial de progresión del ejercicio
✅ **Finalizado**

## Summary
Sustituir el placeholder de `ExerciseHistory` por una pantalla con la progresión semanal del ejercicio medida con el 1RM estimado (Epley con reps del CSV + RIR, normalizado a las reps del CSV: "peso equivalente"), una gráfica de línea con `react-native-gifted-charts` y la lista de series por semana. Ver `docs/use-cases/05-exercise-history.md`.

## Phases

### Phase 1: Dependencias + lógica de progresión
- [x] Instalar `react-native-svg`, `react-native-gifted-charts` y `tslib` (dependencia que gifted-charts no declara) con `npx expo install`
- [x] Crear `src/constants/rir.ts`: `RIR_VALUES` (fallo −2, perfecta 0, rir1-2 1,5, rir3+ 3), `RIR_DISPLAY` y `getRirColor`
- [x] Crear `src/server/exercise-progress.ts` con funciones puras:
  - `parseReps(reps, setIndex)`: número fijo, rango (punto medio) y pirámide "12,10,8,6" (reps por serie)
  - `equivalentWeight(weight, reps, rirLabel, refReps)` (Perfecta = el propio peso) y `estimate1RM`
  - `groupByWeek(entries)` → semanas (lunes local) con mejor serie, 1RM y series por día
- [x] Añadir `getExerciseHistory(exerciseId)` en `src/server/database/index.ts`: series de todos los ejercicios con el mismo nombre, con las reps del CSV y la fecha

### Phase 2: Pantalla
- [x] Reescribir `src/screens/exercise-history.tsx`:
  - Título = nombre del ejercicio
  - Tarjeta resumen: peso equivalente de la última semana, Δ vs semana anterior y vs primera
  - `LineChart` semanal con colores del tema, área degradada, eje Y con pasos enteros, scroll solo si no caben los puntos
  - Detalle de la semana seleccionada (mejor serie); tocar una semana de la lista la selecciona en la gráfica
  - Lista de semanas → días → series (peso + RIR, ★ mejor serie)
  - Estado vacío "Aún no hay historial para este ejercicio"
- [x] "Poblar con ejemplo" (dev) crea 6 semanas de sesiones en el primer día para probar el historial
- [x] Comprobar tipos (`npx tsc --noEmit`) y probar en web

---

## Next step
Implementación completada. Requiere rebuild nativo (`react-native-svg`).
