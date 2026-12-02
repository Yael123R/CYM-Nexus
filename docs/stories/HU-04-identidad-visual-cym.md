# HU-04 — Identidad visual CYM sobre la plantilla

- **Estado:** completada
- **Fase:** 0 Fundación
- **Completada:** 02/12/2026, con revisión visual manual aprobada y autorización humana
- **Depende de:** HU-03b
- **Verificación:** 02/12/2026; lint/build, comprobación HTTP y revisión visual.
- **No incluye:** rediseño completo de pantallas, Stepper ni componentes de negocio.

## Historia

**Como** equipo CYM, **quiero** que el portal y el panel usen la marca de la empresa, **para** que se vean como un producto propio y coherente.

## Criterios de aceptación

- [x] Los colores de marca están definidos como tokens en el tema de Tailwind: rojo corporativo, azul marino y gris azulado. Reemplazan el color primario de la plantilla.
- [x] Hay tokens para los estados reutilizables: pendiente (gris), en proceso (azul), requiere acción o espera de terceros (ámbar), completado (verde), rechazado o alerta (rojo).
- [x] Los estados tienen un componente que exige icono y texto, no solo color.
- [x] La marca textual "CYM Computadoras e Ingeniería" aparece en el sidebar y header móvil del panel, en el header del portal y en el login.
- [x] `<html lang="es">` y textos del login y del portal en español (Perú).
- [x] Existen utilidades reutilizables para moneda `S/ 120.00` y fecha `dd/mm/aaaa`.
- [x] El modo claro está correcto; el modo oscuro queda para después.
- [x] `npm run build` y `npm run lint` terminan sin errores.
- [x] Autorización humana para marcar la historia como completada.

## Tareas

- [x] Reemplazar la escala `brand-*` por la paleta roja corporativa.
- [x] Añadir tokens `cym-red`, `cym-navy`, `cym-slate` y `cym-slate-strong`.
- [x] Añadir tokens de estado y el componente `StatusBadge`.
- [x] Crear `CymBrand` y aplicarlo en sidebar, header móvil, portal y panel de login.
- [x] Establecer `<html lang="es">`.
- [x] Crear `formatCurrency` y `formatDate` en `src/utils/format.ts`.
- [x] Actualizar sombras y detalles que conservaban el azul de TailAdmin.
- [x] Ejecutar lint, build y comprobación HTTP.

## Decisiones y supuestos

- `brand-50…950` es ahora la escala del rojo corporativo; `cym-navy` y `cym-slate` son tokens semánticos para superficies oscuras y fondos gris azulados.
- Los cinco estados usan tokens independientes y `StatusBadge` recibe `label` obligatorio, para que el icono nunca sustituya al texto.
- `StatusBadge` queda disponible para badges y para el Stepper futuro; no se usa todavía en componentes de negocio.
- `CymBrand` muestra solo el bloque "CYM" cuando el sidebar está colapsado.
- El atributo `lang` se fija en `es` para accesibilidad. El locale de next-intl sigue siendo `en` porque el repositorio solo mantiene `src/messages/en.json`; no se creó una infraestructura de traducciones nueva.
- `formatDate` interpreta cadenas `YYYY-MM-DD` como fecha calendario y formatea en `America/Lima`; `formatCurrency` normaliza el espacio duro de `Intl` para obtener `S/ 120.00`.
- No se modifica el modo oscuro; se mantienen sus variantes existentes.

## Verificación ejecutada

- `npm run lint`: 0 errores y 2 warnings preexistentes (`_data` en los formularios de plantilla).
- `npm run build`: correcto; TypeScript y generación de páginas sin errores.
- Servidor de producción en `localhost:3100`: `/` y `/admin/login` responden `200`.
- HTML de `/`: `<html lang="es">`, marca "CYM Computadoras e Ingeniería" presente.
- HTML de `/admin/login`: marca y texto "Iniciar sesión" presentes.
- CSS compilado: contiene `#e31e24`, `--color-cym-navy`, `--color-status-pending` y las utilidades `bg-status-*`.
- Utilidades: `formatCurrency(120)` devuelve `S/ 120.00` y `formatDate("2026-12-02")` devuelve `02/12/2026`.
- Revisión visual manual en navegador aprobada por el usuario el 02/12/2026.
