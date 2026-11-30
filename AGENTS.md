# Gym Tracker

## Language
- Always communicate with the user in Spanish from Spain (español de España, tuteando al usuario —una sola persona, "tú"/"contigo", nunca "vosotros"— y castellano peninsular), even though code, files, and skills may be in English.

## Stack
- Expo SDK 54 + TypeScript (strict)
- React Native 0.81 + New Architecture enabled
- react-native-web for web target

## Entrypoints
- `src/app/index.ts` → `src/app/_layout.tsx` (root component)

## Commands
| Command | Description |
|---|---|
| `npm start` | Start Expo dev server |
| `npm run web` | Start with web support |
| `npm run android` | Start + launch Android |
| `npm run ios` | Start + launch iOS (macOS only) |

- Dev server at `http://localhost:8081`

## Project conventions
- `docs/plans/` — architecture plans and design docs
- `docs/use-cases/` — feature tasks and requirements for agent reference
- `docs/agent/file-structure.md` — **directory layout + rules for where to place files** — consult this before creating or moving any file
- `.vscode/launch.json` — VS Code run configs (Start Expo, Web, Android)
- `src/` — source code (see `docs/agent/file-structure.md` for layout)

## Notes
- No lint, test, or CI setup yet
- Run `npx expo install <pkg>` for compatible native packages
- Compatible with Expo Go for rapid testing on device

## Native module rebuild reminder
- Cada vez que se instale o modifique un módulo nativo (nuevo `expo install`, cambio en `app.json` plugins, etc.), **avisar al usuario** que necesita ejecutar `npx expo run:android` (o iOS) para rebuild antes de probar en dispositivo/emulador nativo.
- Los cambios que solo afectan a web (`npm run web`) no necesitan rebuild.

## Plan management
- When finalizing a plan in `docs/plans/`, mark all checkboxes as `[x]`, add a `✅ **Finalizado**` status line, and prefix the filename with `✅` (e.g. `✅2026_05_13-importar-csv.md`).
