# Botones de acción (RIR y Acabar ejercicio)

## Descripción
Cuatro botones de RIR permiten registrar el resultado de cada serie: al pulsarlos se guarda el peso seleccionado en el selector junto con una etiqueta que indica la intensidad del esfuerzo. Un quinto botón, "Acabar ejercicio", da por terminado el ejercicio actual y avanza al siguiente pendiente.

## Botones de RIR (registran una serie)
- **Perfecta** (etiqueta `perfecta`): serie perfecta, 0 repeticiones en reserva sin llegar al fallo
- **Al fallo** (etiqueta `fallo`): se llegó al fallo muscular
- **RIR 1-2** (etiqueta `rir1-2`): quedaban 1-2 repeticiones en reserva
- **RIR 3+** (etiqueta `rir3+`): quedaban 3 o más repeticiones en reserva

## Botón "Acabar ejercicio"
- No registra ninguna serie: marca el ejercicio actual como completado y avanza al siguiente ejercicio no completado
- Si quedan series por registrar (menos registros que series definidas en el CSV), muestra el diálogo "Series pendientes" ("Todavía tienes N series sin registrar de «Ejercicio». ¿Continuar de todas formas?") con las opciones "Seguir entrenando" y "Continuar"
- Si no quedan ejercicios sin completar, se activa el flujo de finalización (ver 12)

## Flujo
1. El usuario selecciona el peso con el selector de peso
2. Pulsa uno de los cuatro botones de RIR
3. El sistema guarda en base de datos: sesión, ejercicio, número de serie, peso, etiqueta RIR y timestamp
4. El temporizador de descanso se reinicia a la duración configurada, listo para iniciarse
5. El usuario repite para cada serie y, al terminar, pulsa "Acabar ejercicio"

## Acceptance Criteria
- Los cinco botones están visibles y accesibles durante la sesión
- Cada botón tiene un color e icono distintivo para diferenciarlos rápidamente
- Al pulsar un botón de RIR, se guarda el registro en la base de datos de forma inmediata y se permanece en el mismo ejercicio
- Si "Sonidos de motivación extra" está activado en Ajustes, cada botón de RIR reproduce su propio sonido
- "Acabar ejercicio" avisa de las series pendientes antes de avanzar
- Feedback háptico al pulsar cualquier botón
