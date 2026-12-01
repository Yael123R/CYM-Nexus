# HU-01 — Base del proyecto con TailAdmin Free y calidad de código

- **Estado:** completada
- **Fase:** 0 Fundación
- **Depende de:** nada

## Historia

**Como** desarrollador del proyecto, **quiero** que la plantilla TailAdmin Free esté instalada, compile y pase las verificaciones de calidad, **para** partir de una base estable antes de construir funcionalidades.

## Contexto

- La base es TailAdmin Free (`free-nextjs-admin-dashboard`): Next.js 16, React 19, TypeScript, Tailwind, Base UI y cva.
- La versión Free es solo interfaz: no trae autenticación ni base de datos. Eso se agrega en HU-02 y HU-03a.
- Estado conocido: `npm run build` pasa; `npm run lint` falla con 3 errores y 1093 warnings.

## Criterios de aceptación

- [x] `npm install` y `npm run dev` levantan la app en `localhost:3000`.
- [x] `npm run build` pasa sin errores.
- [x] Los 3 errores de lint están resueltos, con corrección real o una desactivación puntual justificada con comentario:
  - `src/context/theme-context.tsx` (líneas ~33 y ~57)
  - `src/hooks/use-mobile.ts` (línea ~16)
  - Regla: `react-hooks/set-state-in-effect`
- [x] La configuración de ESLint no reporta warnings de archivos que no son del proyecto (código generado, `.next`, `node_modules`). Se documenta qué se excluyó y por qué.
- [x] `npm run lint` termina sin errores. Los warnings restantes se listan en `docs/progress.md` con su cantidad.
- [x] Existe `.env.example` (aunque esté casi vacío) y `.env*` real está en `.gitignore`.
- [x] Se revisó `LICENSE` y se conserva el aviso de la plantilla.
- [x] Se creó en `docs/plan.md` (o en `docs/template-inventory.md`) un inventario de las páginas y componentes de la plantilla, marcados como "conservar" o "reemplazar después". **No se borra nada en esta historia.**
- [x] La advertencia `MODULE_TYPELESS_PACKAGE_JSON` de `postcss.config.js` se anota; solo se corrige si el cambio es trivial y no rompe el build.

## Tareas

- [x] Ejecutar lint y guardar la salida resumida.
- [x] Corregir los 3 errores de `react-hooks/set-state-in-effect`.
- [x] Ajustar la configuración de ESLint para reducir ruido.
- [x] Crear `.env.example` y verificar `.gitignore`.
- [x] Crear el inventario de la plantilla.
- [x] Actualizar `docs/progress.md` y marcar esta historia como completada.

## Fuera de alcance

- Instalar Prisma, Better Auth o cualquier librería nueva.
- Cambiar estilos, colores o textos.
- Eliminar páginas o componentes de la plantilla.
