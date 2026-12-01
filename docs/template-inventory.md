# Inventario de la plantilla TailAdmin Free

Inventario de páginas y componentes de la plantilla base (`free-nextjs-admin-dashboard`, v2.5.2) para decidir qué se conserva y qué se reemplaza al construir CYM.

**Nada se elimina en esta historia.** Las marcas son orientativas para las siguientes historias.

## Leyenda

| Marca | Significado |
| --- | --- |
| **Conservar** | Se mantiene tal cual o con cambios menores (textos/tokens). |
| **Adaptar** | Se reutiliza como referencia o se ajusta a CYM (datos, roles, formularios). |
| **Reemplazar después** | Es una demo o mock que se sustituirá por funcionalidad real de CYM. No se borra todavía. |

## Páginas (rutas)

| Ruta | Origen | Marca | Nota |
| --- | --- | --- | --- |
| `/` | `(admin)/page.tsx` | Reemplazar después | Dashboard demo de e-commerce; será el dashboard de CYM (Fase 5). |
| `/calendar` | `(admin)/(main)/calendar` | Reemplazar después | Calendario demo con FullCalendar. |
| `/profile` | `(admin)/(main)/profile` | Reemplazar después | Perfil demo; se ajustará al personal (Better Auth). |
| `/form-elements` | `(admin)/(main)/form-elements` | Adaptar | Referencia de inputs, selects, textareas, dropzone, etc. |
| `/basic-tables` | `(admin)/(main)/(tables)/basic-tables` | Adaptar | Referencia de tablas (TanStack Table) para órdenes. |
| `/blank` | `(admin)/(main)/(pages)/blank` | Reemplazar después | Página vacía de ejemplo. |
| `/error-404` | `(admin)/(main)/(pages)/error-404` | Adaptar | Reutilizable; adaptar textos a es-PE. |
| `/signin` | `(full-width-pages)/(auth)/signin` | Reemplazar después | Formulario mock; se conectará a Better Auth (HU-03a). |
| `/signup` | `(full-width-pages)/(auth)/signup` | Reemplazar después | No se usará para clientes; evaluar en HU-03a. |
| `/line-chart` | `(admin)/(others-pages)/(chart)/line-chart` | Adaptar | Referencia ApexCharts. |
| `/bar-chart` | `(admin)/(others-pages)/(chart)/bar-chart` | Adaptar | Referencia ApexCharts. |
| `/alerts` | `(admin)/(others-pages)/(ui-elements)/alerts` | Conservar | Demo de referencia de UI. |
| `/avatars` | `(admin)/(others-pages)/(ui-elements)/avatars` | Conservar | Demo de referencia de UI. |
| `/badge` | `(admin)/(others-pages)/(ui-elements)/badge` | Conservar | Demo de referencia de UI (útil para estados de orden). |
| `/buttons` | `(admin)/(others-pages)/(ui-elements)/buttons` | Conservar | Demo de referencia de UI. |
| `/images` | `(admin)/(others-pages)/(ui-elements)/images` | Conservar | Demo de referencia de UI. |
| `/videos` | `(admin)/(others-pages)/(ui-elements)/videos` | Conservar | Demo de referencia de UI. |
| `not-found` | `[locale]/not-found.tsx` | Conservar | Adaptar textos a es-PE. |

## Componentes

### Compartidos y reutilizables

| Grupo | Marca | Nota |
| --- | --- | --- |
| `src/components/ui/*` (40 archivos) | Conservar | Primitivas Base UI + cva: button, dialog, sheet, field, input, select, combobox, table, tabs, sidebar, etc. Es la base para toda la UI. |
| `src/components/common/*` | Conservar | `component-card`, `page-breadcrumb`, `grid-shape`, `theme-toggler`, `vector-map`. |
| `src/icons/*` (156 archivos) | Conservar | Iconos reutilizados en toda la app. |
| `src/context/theme-context.tsx` | Conservar | Tema claro/oscuro/auto (corregido en HU-01). |
| `src/hooks/use-mobile.ts` | Conservar | Detección de breakpoint (corregido en HU-01). |
| `src/utils/*` | Conservar | `cn`, `getInitials`. |

### Shell y navegación

| Grupo | Marca | Nota |
| --- | --- | --- |
| `src/layout/app-layout/sidebar/*` | Adaptar | El menú (`data.tsx`) se reemplazará por rutas y permisos de CYM. |
| `src/layout/app-layout/header/*` | Adaptar | Header del panel. |
| `src/layout/header/user-dropdown/*` | Adaptar | Se conectará a la sesión de Better Auth (HU-03a). |
| `src/layout/header/notification-dropdown/*` | Reemplazar después | Notificaciones demo. |
| `src/layout/header/theme-toggler/*` | Conservar | Selector de tema. |

### Demos por área (`components/main`)

| Grupo | Marca | Nota |
| --- | --- | --- |
| `main/dashboard/ecommerce/*` | Reemplazar después | Métricas, gráficos y pedidos demo. |
| `main/calendar/*` | Reemplazar después | Calendario demo (FullCalendar). |
| `main/forms/*` | Adaptar | Referencia de formularios con react-hook-form + Zod. |
| `main/pages/blank-page/*` | Reemplazar después | Página vacía. |
| `main/pages/error-404/*` | Adaptar | Reutilizable. |
| `main/profile/*` | Reemplazar después | Perfil demo (datos personales, seguridad, direcciones). |
| `main/tables/basic-tables/*` | Adaptar | Referencia de tablas; base para la lista de órdenes. |

### Demos por área (`components/others`)

| Grupo | Marca | Nota |
| --- | --- | --- |
| `others/auth/sign-in/*` y `others/auth/sign-up/*` | Reemplazar después | Formularios mock; se conectarán a Better Auth (HU-03a). |
| `others/charts/line/*` y `others/charts/bar/*` | Adaptar | Referencia ApexCharts. |
| `others/ui-elements/{alerts,avatars,badges,buttons,images,videos}/*` | Conservar | Demos de referencia de UI. |

### Infraestructura

| Elemento | Marca | Nota |
| --- | --- | --- |
| `src/i18n/*` + `src/messages/en.json` | Adaptar | Hoy solo `en`; se definirá `es-PE`. |
| `src/proxy.ts` | Adaptar | Middleware de next-intl; se añadirá protección de sesión en HU-03a. |
| `src/app/globals.css` (`@theme`) | Conservar | Tokens de Tailwind v4; se ajustarán a la identidad CYM en HU-04. |
| `public/images/*` | Conservar | Assets de la plantilla. |
| `public/maplibre/*` | Conservar | Bundle vendorizado del mapa; excluido de ESLint por ser código de terceros. |
| `LICENSE` | Conservar | Aviso MIT de TailAdmin (Copyright 2023 TailAdmin). |

## Configuración relevante

- `next.config.ts`: SVGR, imágenes locales, redirects de demos. Conservar; añadir redirects de rutas renombradas cuando aplique.
- `eslint.config.mjs`: se añadió `public/**` a los ignores globales porque contiene JS vendorizado/generado (maplibre) y no código del proyecto.
- `postcss.config.js`: genera la advertencia `MODULE_TYPELESS_PACKAGE_JSON`; no se corrigió para no alterar `package.json` en esta historia.
