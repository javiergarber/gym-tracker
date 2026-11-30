# Pantalla de Ajustes

## Descripción
Pantalla central que agrupa las configuraciones de la aplicación: tema, tiempo de descanso, peso por defecto, sonidos y paso de los decimales del selector de peso.

## Secciones

### Tema
- Selector entre dos temas: Némesis (oscuro) y Aurora (claro)
- Muestra una previsualización de los colores de cada tema

### Tiempo de descanso
- Selector con opciones predefinidas: 60 segundos, 90 segundos, 120 segundos
- El valor seleccionado se usa como predeterminado en el temporizador de descanso
- Interruptor "Sonido de fin de descanso" para activar o desactivar el pitido de los últimos segundos

### Peso por defecto
- Selector con opciones predefinidas (10, 15, 20, 25, 30, 40, 50, 60 kg)
- Es el peso inicial del selector cuando un ejercicio no tiene registros previos

### Sonido
- Interruptor "Sonidos de motivación extra": reproduce un sonido distinto al pulsar cada botón de RIR

### Step de decimales
- Selector del paso de la columna decimal del selector de peso: 0,05 / 0,10 / 0,20 / 0,25 / 0,50

### Desarrollo (solo en modo desarrollo)
- Botones para limpiar la BD, poblarla con datos de ejemplo y resetear los ajustes

## Flujo
1. El usuario accede a Ajustes desde la Home
2. Puede modificar cualquier sección de forma independiente
3. Los cambios se guardan automáticamente al seleccionarlos

## Acceptance Criteria
- La pantalla de Ajustes es accesible desde la Home (icono de engranaje)
- Las secciones están claramente separadas con títulos
- La sección de tema muestra ambos temas con sus colores representativos
- La sección de descanso tiene un selector de tiempo claro
- Todos los cambios se guardan automáticamente sin botón de confirmación y persisten al reabrir la app
- Se puede volver atrás a la pantalla anterior
