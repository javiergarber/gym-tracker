# Selector de peso

## Descripción
Control para seleccionar el peso levantado durante una serie. Consta de dos carruseles verticales: uno para la parte entera del número y otro para la parte decimal. El peso seleccionado se utiliza al pulsar los botones de acción.

## Flujo
1. Durante la sesión activa, el selector de peso aparece debajo del carrusel de ejercicios
2. El usuario hace scroll en el carrusel izquierdo para cambiar la parte entera (0 a 200)
3. El usuario hace scroll en el carrusel derecho para cambiar la parte decimal (según el paso configurado en Ajustes)
4. El peso combinado se muestra en grande
5. Al pulsar un botón de acción, se guarda el peso seleccionado

## Acceptance Criteria
- Dos carruseles verticales independientes: entero (0-200) y decimal
- Los valores decimales dependen del "Step de decimales" configurado en Ajustes (0,05 / 0,10 / 0,20 / 0,25 / 0,50; por defecto 0,25)
- Cada carrusel muestra varios valores visibles, con el valor seleccionado centrado y resaltado
- El peso combinado se muestra en kg junto a los carruseles
- Los carruseles hacen snap al valor más cercano al soltar
- Valor inicial del selector para cada ejercicio, por orden de prioridad:
  1. El último peso seleccionado o registrado para ese ejercicio en la sesión actual
  2. El peso registrado para ese ejercicio en la última sesión completada de ese día
  3. El "Peso por defecto" configurado en Ajustes
- Al cambiar de ejercicio en el carrusel y volver, se mantiene el peso que se había seleccionado
- Los carruseles son fáciles de usar con el pulgar durante el entrenamiento
