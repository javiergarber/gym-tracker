# Home — Lista de entrenamientos

## Descripción
La pantalla principal de la aplicación muestra todos los entrenamientos disponibles. El usuario puede ver la lista y seleccionar uno para ver su detalle o comenzar a entrenar.

## Flujo
1. Al abrir la app, se carga la pantalla Home
2. Si hay entrenamientos, se muestran en formato de lista
3. Si no hay entrenamientos, se muestra un mensaje y un botón para crear uno
4. El usuario pulsa sobre un entrenamiento para ver su detalle
5. El usuario pulsa "Nuevo entrenamiento" para crear uno vacío o importar un CSV (ver 01)
6. Hay un icono de Ajustes accesible desde la Home
7. Al deslizar una tarjeta hacia la izquierda (o mantenerla pulsada) aparecen los botones **Duplicar**, **Renombrar** y **Eliminar**

## Flujo: duplicar un entrenamiento
1. El usuario desliza la tarjeta y pulsa "Duplicar"
2. Se abre el diálogo "Duplicar entrenamiento" con el nombre propuesto "<nombre> (copia)", que puede cambiar
3. Al pulsar "Duplicar", aparece la copia al principio de la lista con los mismos días, ejercicios, series y repeticiones
4. Las sesiones registradas no se copian, pero como el historial agrupa por nombre de ejercicio, la copia muestra y continúa el mismo progreso

## Acceptance Criteria
- La pantalla principal muestra una lista de entrenamientos ordenados por fecha de creación (más reciente primero)
- Cada entrenamiento se muestra como una tarjeta con su nombre
- Al pulsar un entrenamiento se navega al detalle del mismo
- **Estado vacío**: si no hay entrenamientos, se muestra el texto "No hay entrenamientos todavía, ¡crea uno!" y un botón "Nuevo entrenamiento"
- **Siempre visible**: un botón "Nuevo entrenamiento" en la parte superior o inferior de la pantalla para crear un entrenamiento (vacío o desde CSV)
- Hay un icono de Ajustes accesible desde la Home
- Cada tarjeta permite duplicar (con un nombre nuevo, obligatorio), renombrar y eliminar (con confirmación); solo una tarjeta abierta a la vez
- La interfaz es limpia, moderna y colorida acorde al tema seleccionado
