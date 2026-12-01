# Progreso del proyecto

Formato de cada entrada:

`Fecha | Historia | Resumen`

01/12/2026 | HU-01 | Base TailAdmin verificada: `npm install` sin cambios y `npm run dev` responde HTTP 200 en localhost:3000; `npm run build` OK. Lint sin errores, quedan 2 warnings (`_data` sin usar en `others/auth/sign-in/form.tsx:38` y `sign-up/form.tsx:41`). Corregidos los 3 errores `react-hooks/set-state-in-effect` con `useSyncExternalStore` en `theme-context.tsx` y `use-mobile.ts`. ESLint ignora `public/**` (bundle vendored de maplibre); documentado en `docs/template-inventory.md`. Añadidos `.env.example` y `!.env.example` en `.gitignore`; `LICENSE` intacto. Pendiente: advertencia `MODULE_TYPELESS_PACKAGE_JSON` de `postcss.config.js` (no se corrigió para no tocar `package.json`).
