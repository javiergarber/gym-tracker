# Historial de progresión del ejercicio

## Descripción
Muestra la evolución semanal de un ejercicio. Como progresar no siempre significa subir peso (también se progresa haciendo más repeticiones con el mismo peso), la progresión se mide con el **peso equivalente**: el peso que se movería haciendo justo las repeticiones del CSV (una serie "Perfecta"). Combina el peso levantado con las repeticiones hechas y las que quedaban en reserva (RIR).

## Cálculo del peso equivalente
Para cada serie registrada (basado en la fórmula de Epley):

```
peso equivalente = peso × (1 + (reps + RIR) / 30) / (1 + reps_ref / 30)
```

- Una serie **Perfecta** con las reps del CSV vale exactamente su peso (47,5 kg × 12 Perfecta → 47,5)
- Con repeticiones en reserva vale algo más (RIR 1-2 → 49,2; RIR 3+ → 50,9) y al fallo algo menos (45,2)
- **reps**: repeticiones definidas en el CSV para esa serie:
  - Número fijo ("12"): igual en todas las series
  - Rango ("10-12"): el punto medio (11)
  - Pirámide ("12,10,8,6"): cada serie la suya (serie 3 → 8); si se hacen más series que las definidas, se usa la última
  - Sin repeticiones en el CSV (celda vacía): se suponen **10** (`DEFAULTS.defaultReps` en `src/constants/defaults.ts`); en pantalla se marcan con *
- **reps_ref**: repeticiones de la primera serie del ejercicio. En ejercicios sin pirámide coincide con `reps`; en pirámides permite comparar todas las series en la misma escala
- **RIR**: valor numérico de la etiqueta pulsada al registrar la serie:

| Etiqueta | Significado | Valor |
|---|---|---|
| Al fallo | No se llegó a las repeticiones del CSV (faltaron unas 2) | −2 |
| Perfecta | Justo las repeticiones del CSV, sin margen | 0 |
| RIR 1-2 | Sobraban 1-2 repeticiones | 1,5 |
| RIR 3+ | Sobraban 3 o más repeticiones | 3 |

Estos valores están centralizados en `src/constants/rir.ts` para poder ajustarlos.

El valor de cada **semana** (lunes a domingo) es el mejor peso equivalente de todas las series de esa semana.

## Alcance
El historial agrupa las series de **todos los ejercicios con el mismo nombre** (sin distinguir mayúsculas ni espacios en los extremos), aunque pertenezcan a entrenamientos importados distintos. Así la progresión continúa al importar un CSV nuevo.

## Flujo
1. El usuario accede desde el detalle del día pulsando "Historial" en un ejercicio
2. Se muestra un resumen con el peso equivalente de la última semana y su variación
3. Se muestra una gráfica de línea con un punto por semana
4. Al tocar un punto se ve qué serie dio ese valor
5. Debajo se muestra la tarjeta de la semana seleccionada en la gráfica (por defecto la última) con todas sus series registradas
6. Si no hay historial, se muestra un mensaje indicándolo

## Acceptance Criteria
- Se muestra el nombre del ejercicio como título
- Resumen: peso equivalente de la última semana (indicando a cuántas repeticiones), diferencia con la semana anterior y con la primera semana registrada
- Gráfica de línea: eje X = semanas (fecha del lunes, dd/MM), eje Y = mejor peso equivalente de la semana (kg)
- La gráfica usa los colores del tema activo y permite scroll horizontal si hay muchas semanas, mostrando por defecto las más recientes
- Al tocar un punto se muestra la mejor serie de esa semana (fecha, peso × reps, etiqueta RIR y peso equivalente) y la tarjeta de abajo pasa a esa semana
- Tarjeta de la semana seleccionada: peso equivalente, diferencia con la semana anterior y cada día con sus series (peso y etiqueta RIR, ★ en la mejor). No hay lista de todas las semanas ni nota explicativa al pie
- Si no hay sesiones registradas, se muestra: "Aún no hay historial para este ejercicio"
- Se puede volver atrás al detalle del día
