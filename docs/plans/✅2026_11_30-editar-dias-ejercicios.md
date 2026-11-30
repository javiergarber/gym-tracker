# Feature: Editar y eliminar días y ejercicios
✅ **Finalizado**

## Summary
Permitir editar el nombre y subtítulo de los días, y el nombre, series y repeticiones de los ejercicios de un entrenamiento importado. Ver `docs/use-cases/13-edit-days-exercises.md`.

## Phases

### Phase 1: DB
- [x] `updateDay(dayId, name, subtitle)` en `src/server/database/index.ts`
- [x] `updateExercise(exerciseId, { name, series, reps })`: actualiza `exercises` y regenera las filas de `sets` (en transacción)

### Phase 2: UI
- [x] Componente genérico `src/components/edit-fields-modal.tsx` (título, campos con etiqueta/placeholder/ayuda/validación, Guardar/Cancelar)
- [x] `src/components/edit-day-modal.tsx`: diálogo de nombre + subtítulo del día (usado en dos pantallas)
- [x] `workout-detail.tsx`: botón ✎ en cada tarjeta de día; recarga los días al volver a la pantalla
- [x] `day-detail.tsx`: botón ✎ en la cabecera → editar el día; botón ✎ en cada ejercicio → editar nombre, series y reps
- [x] Bloquear la edición de ejercicios si hay un entrenamiento en curso en ese día
- [x] Comprobar tipos y probar en web (edición, validación y persistencia tras recargar)

### Phase 3: Deslizar para editar/eliminar (cambio pedido tras probarlo)
- [x] `deleteDay(dayId)` y `deleteExercise(exerciseId)` (borrado en cascada)
- [x] Extraer el deslizamiento de `workout-card.tsx` a `src/components/swipeable-card.tsx` (Editar/Eliminar, una fila abierta a la vez) y reutilizarlo en la tarjeta de rutina
- [x] Generalizar `delete-workout-confirm-dialog.tsx` → `confirm-delete-dialog.tsx` (título + mensaje) y añadir `info-dialog.tsx`
- [x] `workout-detail.tsx`: tarjetas de día deslizables (sin botón ✎); bloquear eliminar el día con un entrenamiento en curso en él
- [x] `day-detail.tsx`: quitar el ✎ de la cabecera; tarjetas de ejercicio deslizables (sin botón ✎); mensajes de lista vacía
- [x] Probar en web: editar y eliminar días y ejercicios, y que la tarjeta de rutina sigue igual

### Phase 4: Añadir días y ejercicios
- [x] `createDay(workoutId, name, subtitle)` y `createExercise(dayId, data)` al final de la lista (`sort_order` = máximo + 1); `insertSets` compartido con `updateExercise`
- [x] `src/components/add-button.tsx`: botón discontinuo "+ Añadir …" al final de las listas
- [x] `EditDayModal` sirve para crear (sin `day`) o editar; el diálogo de ejercicio de `day-detail.tsx` también
- [x] Bloquear añadir ejercicios con un entrenamiento en curso en ese día; desactivar "Comenzar" en un día sin ejercicios
- [x] Probar en web: añadir día y ejercicios, y que persisten tras recargar

### Phase 5: Duplicar entrenamiento
- [x] `duplicateWorkout(workoutId, name)`: copia días, ejercicios y series en una transacción (sin sesiones)
- [x] `SwipeableCard` admite acciones extra (`extraActions`); la tarjeta de rutina muestra Duplicar · Renombrar · Eliminar
- [x] `EditFieldsModal` con `requireChanges={false}` para aceptar el nombre propuesto "<nombre> (copia)"
- [x] Quitar la capa transparente de Home que tapaba los botones de la tarjeta (ya la cierra `SwipeableCard`)
- [x] Probar en web: duplicar, que la copia tiene los mismos días y ejercicios, y su historial

### Phase 6: Modo edición con reordenación (sustituye al deslizar en días y ejercicios)
- [x] `reorder(table, ids)`: guarda `sort_order` en una transacción
- [x] `src/components/reorderable-list.tsx`: lista que se reordena arrastrando un asa (gesture-handler + Animated, sin librerías nuevas); durante el arrastre solo desplaza las tarjetas y aplica el orden al soltar
- [x] `src/components/edit-mode-button.tsx`: botón "Editar"/"Listo" de la cabecera y botones ✎/🗑 de las tarjetas
- [x] `workout-detail.tsx` y `day-detail.tsx`: modo edición (✎, 🗑, asa, "+ Añadir …"); fuera de él, vista normal. Se abre en modo edición si la lista está vacía
- [x] `day-detail.tsx`: bloquear el modo edición con un entrenamiento en curso en ese día; ocultar "Comenzar" mientras se edita
- [x] Probar en web: reordenar días y ejercicios (y que persiste), editar, eliminar, añadir y rutina vacía

### Phase 7: Sugerencias de nombre de ejercicio
- [x] `getExerciseNames()`: nombres distintos (sin distinguir mayúsculas) de todas las rutinas, del más usado al menos
- [x] `EditFieldsModal`: opción `suggestions` por campo; filtra sin tildes ni mayúsculas, prioriza los que empiezan igual (máx. 5) y se oculta al coincidir
- [x] `day-detail.tsx`: pasar los nombres al campo "Nombre" del diálogo de ejercicio
- [x] Probar en web: sugerencias para "jal", "REMO", "biceps", "press"; elegir una y que el ejercicio nuevo comparta historial

---

## Next step
Implementación completada.
