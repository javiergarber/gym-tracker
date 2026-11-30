# Sesión de entrenamiento activa

## Descripción
Pantalla principal durante la realización del entrenamiento. Muestra un cronómetro con el tiempo transcurrido, el temporizador de descanso, un carrusel de ejercicios (anterior, actual, siguiente) navegable mediante deslizamiento horizontal, el selector de peso y los botones para registrar cada serie.

## Flujo
1. El usuario inicia el entrenamiento desde el detalle del día
2. Se abre la pantalla de sesión activa con el cronómetro corriendo
3. Se muestra el primer ejercicio no completado en el carrusel
4. El usuario puede deslizar horizontalmente para ver anterior/siguiente ejercicio
5. Registra cada serie con los botones de RIR y pulsa "Acabar ejercicio" para avanzar al siguiente pendiente (ver 10)
6. Desde el menú de opciones puede pausar/reanudar, cancelar o finalizar el entrenamiento
7. Desde el menú de opciones también puede acceder a "Modificar registro" para gestionar los datos del ejercicio actual
8. Con el botón de atrás minimiza la sesión y puede seguir navegando por la app

## Acceptance Criteria
- El cronómetro se inicia automáticamente al entrar
- Cronómetro visible en la parte superior con formato HH:MM:SS; muestra "EN PAUSA" cuando está pausado
- Botón de opciones que despliega: Pausar/Reanudar, Cancelar entrenamiento, Finalizar entrenamiento, Modificar registro
- Carrusel de ejercicios: se muestra el ejercicio actual a pantalla completa, con previsualización del anterior y siguiente a los lados
- El deslizamiento horizontal permite moverse entre ejercicios libremente (no solo en orden)
- Si se pausa, el cronómetro se detiene y se reanuda al despausar
- **Cancelar entrenamiento**: pide confirmación ("El progreso de esta sesión se perderá"), descarta la sesión y vuelve al detalle del día
- **Finalizar entrenamiento**: pide confirmación ("La sesión se guardará como completada") y activa el flujo de finalización (ver 12)
- Al completar todos los ejercicios, el cronómetro se detiene automáticamente y se activa el flujo de finalización
- **Minimizar**: el botón de atrás (o el gesto de volver) minimiza la sesión sin perderla; en las demás pantallas aparece una barra con el tiempo transcurrido que permite volver a la sesión
- "Modificar registro" abre una vista donde el usuario puede borrar registros del ejercicio actual, modificar el peso o RIR de una serie existente, o reordenar las series
- Los cambios realizados en "Modificar registro" se guardan en la base de datos
- El diseño es limpio, con colores del tema activo, y prioriza la legibilidad durante el esfuerzo
