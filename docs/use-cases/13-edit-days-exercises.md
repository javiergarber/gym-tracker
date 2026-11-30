# Añadir, editar, eliminar y reordenar días y ejercicios

## Descripción
El usuario puede ajustar un entrenamiento (importado o creado vacío) sin tocar el CSV: añadir días y ejercicios, cambiar el nombre y el subtítulo de cada día, el nombre, las series y las repeticiones de cada ejercicio, eliminarlos y cambiar su orden. Todo se hace desde un **modo edición** que se activa con el botón **Editar** de la cabecera (en la vista de días y en la de ejercicios).

## Modo edición
1. El usuario pulsa **Editar** en la cabecera; el botón pasa a **Listo**
2. Cada tarjeta muestra los botones **✎** (editar) y **🗑** (eliminar) y un asa **≡** para arrastrarla
3. Al final de la lista aparece "+ Añadir día" o "+ Añadir ejercicio"
4. Pulsa **Listo** para volver a la vista normal (las tarjetas de día vuelven a abrir el día y las de ejercicio a mostrar "Historial")

Un entrenamiento sin días o un día sin ejercicios se abre directamente en modo edición.

## Flujo: reordenar
1. En modo edición, el usuario mantiene el asa ≡ de una tarjeta y la arrastra arriba o abajo
2. Las demás tarjetas se apartan para dejarle hueco
3. Al soltar, el nuevo orden se guarda

## Flujo: añadir
1. Pulsa "+ Añadir día" / "+ Añadir ejercicio"
2. Se abre el diálogo "Nuevo día" (nombre y subtítulo) o "Nuevo ejercicio" (nombre, series y repeticiones)
3. Al pulsar "Añadir", aparece al final de la lista

## Flujo: editar
1. Pulsa ✎ en la tarjeta
2. Se abre el diálogo con los valores actuales; los modifica y pulsa "Guardar"

## Flujo: eliminar
1. Pulsa 🗑 en la tarjeta
2. Se pide confirmación (un día borra sus ejercicios y su historial; un ejercicio, sus series registradas)
3. Al confirmar, desaparece de la lista

## Sugerencias de nombre de ejercicio
Al escribir el nombre de un ejercicio (al añadirlo o editarlo) aparecen debajo, bajo el rótulo "Ya usados en tus rutinas", hasta 5 nombres que ya existen en cualquier rutina y contienen lo escrito (sin distinguir mayúsculas ni tildes: "jal" → "Jalón"; primero los que empiezan igual, luego los más usados). Al pulsar uno se rellena el campo y la lista se oculta. Así el mismo ejercicio se llama igual en todas las rutinas y comparte historial (ver 05).

## Formato de los campos
- **Series**: número de series, o rango ("3-4"); se crean tantas series como el primer número
- **Repeticiones** (opcional): igual que en el CSV: fijo ("12"), rango ("10-12") o pirámide ("12,10,8,6")

## Acceptance Criteria
- La vista de días y la de ejercicios tienen un botón "Editar"/"Listo" en la cabecera
- Fuera del modo edición no se muestran los botones de editar, eliminar ni añadir, ni las asas
- En modo edición las tarjetas de día no navegan, las de ejercicio no muestran "Historial" y no se muestra "Comenzar"
- Las tarjetas se reordenan arrastrando su asa ≡; el orden se guarda al soltar y se respeta en toda la app
- El nombre del día es obligatorio; el subtítulo es opcional (vacío = sin subtítulo)
- Al escribir el nombre de un ejercicio se sugieren los nombres ya usados que coinciden; elegir uno lo rellena exactamente igual
- El nombre del ejercicio es obligatorio; las series deben empezar por un número entre 1 y 20; las repeticiones son opcionales
- El botón "Guardar" está deshabilitado si algún campo obligatorio no es válido o no hay cambios
- Eliminar siempre pide confirmación y borra en cascada
- Al editar, las series ya registradas se conservan; si se renombra un ejercicio, su historial pasa a agruparse con el nuevo nombre
- Si hay un entrenamiento en curso en un día, no se puede entrar en modo edición en ese día ni eliminar ese día (se avisa al usuario)
- Si un entrenamiento no tiene días o un día no tiene ejercicios, se muestra un mensaje y se abre en modo edición; en un día sin ejercicios "Comenzar" está desactivado
