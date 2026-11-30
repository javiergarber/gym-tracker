# File Structure Guide

Árbol de directorios y reglas para organizar el código del proyecto.

```
gym-tracker/
├── assets/                   # Archivos estáticos (imágenes, iconos, fuentes)
├── scripts/                  # Scripts de automatización y utilidad
├── src/
│   ├── app/                  # Capa de entrada y navegación
│   │   ├── index.ts          #   Entry point (registerRootComponent)
│   │   ├── _layout.tsx       #   Layout raíz (providers + NavigationContainer)
│   │   ├── navigator.tsx     #   Stack navigator con rutas
│   │   └── navigator.types.ts
│   ├── components/           # Componentes UI reutilizables entre pantallas
│   │   ├── swipeable-card.tsx      #   Tarjeta de rutina: al deslizar/mantener muestra Duplicar, Renombrar y Eliminar
│   │   ├── reorderable-list.tsx    #   Lista que se reordena arrastrando el asa ≡
│   │   ├── edit-mode-button.tsx    #   Botón Editar/Listo de la cabecera y botones ✎/🗑 de las tarjetas
│   │   ├── confirm-delete-dialog.tsx #  Confirmación de borrado (título + mensaje)
│   │   ├── info-dialog.tsx         #   Aviso con un botón "Entendido"
│   │   ├── edit-fields-modal.tsx   #   Diálogo genérico de edición con varios campos, validación y sugerencias
│   │   ├── edit-day-modal.tsx      #   Crear un día o editar su nombre y subtítulo
│   │   ├── add-button.tsx          #   Botón discontinuo "+ Añadir …" al final de una lista
│   │   └── *.tsx
│   ├── constants/            # Constantes, tokens de diseño, tipos globales
│   │   ├── rir.ts            #   Etiquetas RIR: valores para el peso equivalente, textos y colores
│   │   ├── theme.ts          #   Temas (colores)
│   │   ├── tokens.ts         #   Espaciado, tipografía, radios
│   │   └── types.ts          #   Tipos compartidos (Workout, etc.)
│   ├── hooks/                # Hooks y contextos de React reutilizables
│   │   ├── use-database.tsx  #   DatabaseProvider + useDatabase
│   │   ├── use-theme.tsx     #   ThemeProvider + useTheme
│   │   └── dev-provider.tsx  #   DevProvider (solo dev)
│   ├── screens/              # Pantallas completas de la app
│   │   ├── home/             #   Pantalla Home + subcomponentes privados
│   │   │   └── index.tsx
│   │   ├── day-detail.tsx
│   │   ├── exercise-history.tsx  # Historial: gráfica semanal del peso equivalente
│   │   ├── settings.tsx
│   │   └── workout-detail.tsx
│   └── server/               # Lógica de negocio / backend
│       ├── exercise-progress.ts  # Peso equivalente (Epley), reps del CSV, agrupación semanal
│       └── database/          #   Capa de datos
│           ├── index.ts       #     DB client + queries
│           ├── csv-parser.ts  #     Parseador CSV
│           └── seed.ts        #     Datos de ejemplo (dev)
├── app.json
└── package.json
```

## Reglas por carpeta

| Carpeta | Qué va ahí |
|---|---|
| `app/` | Layout raíz, navegación, ficheros de ruta mínimos |
| `components/` | Componentes UI reutilizables en 2+ pantallas |
| `constants/` | Valores fijos, tipos, tokens de diseño |
| `hooks/` | Hooks + contextos React compartidos |
| `screens/` | Pantallas completas; cada carpeta = 1 ruta |
| `server/` | DB, csv-parser, seed — lógica sin UI |

## Reglas generales

- **Componente reutilizable** → `components/`
- **Usado solo en una pantalla** → dentro de esa carpeta en `screens/`
- **Función pura / helper** → `server/` (o `utils/` si se crea)
- **Lógica React reutilizable** → `hooks/`
- **Constantes / tipos globales** → `constants/`
- **Ficheros en kebab-case** (`mi-componente.tsx`), excepto carpetas de ruta (`home/index.tsx`)
- **`.web.tsx`** para variantes web específicas si es necesario
- **Imports con alias `@/`** — `@/components/foo` resuelve a `src/components/foo`. Usar siempre en lugar de rutas relativas largas.
