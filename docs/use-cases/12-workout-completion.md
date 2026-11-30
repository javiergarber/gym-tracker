# Finalización del entrenamiento

## Descripción
El usuario avanza entre ejercicios con el botón "Acabar ejercicio", que marca el ejercicio actual como completado y salta al siguiente ejercicio no completado. Cuando ya no quedan ejercicios por completar, el entrenamiento finaliza con confeti. El usuario también puede finalizar en cualquier momento desde el menú de opciones.

## Ejercicio completado
Un ejercicio se considera completado cuando:
- El usuario pulsa "Acabar ejercicio" en él, o
- Al reanudar una sesión, tiene al menos tantos registros como series definidas en el CSV

## Flujo normal
1. El usuario registra las series del ejercicio actual con los botones de RIR
2. Pulsa "Acabar ejercicio":
   - Si faltan series por registrar → diálogo "Series pendientes" con "Seguir entrenando" (se queda en el ejercicio) o "Continuar" (lo da por completado)
   - Al completarse, el carrusel salta al siguiente ejercicio no completado, aunque esté antes en la lista
3. Cuando no queda ningún ejercicio sin completar → finalización

## Finalización anticipada
1. El usuario abre el menú de opciones y pulsa "Finalizar entrenamiento"
2. Confirma en el diálogo ("La sesión se guardará como completada")
3. Pasa a la finalización aunque queden ejercicios sin completar

## Finalización
1. Se detiene el cronómetro
2. Aparece una animación de confeti en pantalla
3. Se muestra un modal de felicitación con el tiempo total y un recordatorio para estirar
4. El usuario pulsa "Volver": la sesión se marca como completada y vuelve al detalle del día

## Acceptance Criteria
- El sistema no obliga a completar series ni repeticiones; el usuario decide cuándo avanzar
- El carrusel permite navegar a cualquier ejercicio en cualquier orden
- "Acabar ejercicio" avisa si quedan series por registrar en el ejercicio actual
- Tras completar un ejercicio se navega automáticamente al siguiente no completado
- Si no quedan ejercicios sin completar, se pasa a la finalización
- Desde el menú se puede finalizar en cualquier momento, con confirmación
- Al finalizar: el cronómetro se detiene, aparece confeti (unos 3 s) y un modal con:
  - Título "Entrenamiento completado"
  - Tiempo total de la sesión
  - Recordatorio: "No olvides estirar después del entrenamiento."
  - Botón "Volver" para cerrar y regresar al detalle del día
- La sesión se marca como completada en la base de datos
- El diseño del confeti y el modal es alegre y motivador, acorde al tema visual
