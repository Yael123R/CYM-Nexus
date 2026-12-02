# HU-03b — Separación del portal público y protección global del panel

- **Estado:** completada
- **Fase:** 0 Fundación
- **Completada:** 02/12/2026, con verificación HTTP, lint/build y autorización humana
- **Depende de:** HU-03a
- **No incluye:** modelo de órdenes, consulta real por token, Stepper, generación/revocación de tokens, QR, permisos finos por rol ni rediseño visual de HU-04.

## Historia

**Como** responsable de CYM, **quiero** que cualquier persona pueda informarse en el portal público sin ver el panel interno, **para** separar la atención al cliente de la operación administrativa y evitar accesos no autorizados.

## Criterios de aceptación

- [x] La página pública `/` muestra la información del portal CYM, sin sidebar ni formularios de códigos.
- [x] El portal usa un layout propio en `(portal)`, distinto del layout administrativo.
- [x] Todo el panel administrativo vive bajo `/admin/*` y usa el layout de la plantilla.
- [x] Sin sesión, cualquier ruta `/admin/*` redirige a `/admin/login`.
- [x] Con sesión válida, `/admin/login` redirige al dashboard.
- [x] Un usuario con rol no permitido no puede acceder al panel.
- [x] Las páginas de demostración no usadas quedan fuera del menú o inaccesibles públicamente.
- [x] `/s/[token]` muestra siempre el mismo mensaje genérico, sin consultar ni mostrar el token.
- [x] `/` y `/s/[token]` envían `Referrer-Policy: no-referrer`, `Cache-Control: no-store` y `X-Robots-Tag: noindex, nofollow`.
- [x] No existe ninguna ruta o acción que consulte una orden usando solo el correlativo.
- [x] `npm run lint` y `npm run build` terminan sin errores.
- [x] Autorización humana para marcar la historia como completada.

## Tareas

- [x] Crear el route group `(portal)` con layout, página informativa y constantes de contacto.
- [x] Mover las páginas existentes de `(admin)` a `(admin)/admin/*`.
- [x] Convertir `(admin)/layout.tsx` en guard de servidor con `requireStaffSession()`.
- [x] Ajustar `/admin/login` para redirigir solo con un rol válido.
- [x] Reducir el menú administrativo a la ruta `/admin` y actualizar enlaces de logo.
- [x] Crear `/s/[token]` con mensaje genérico y sin consulta de datos.
- [x] Añadir cabeceras de privacidad en `next.config.ts`.
- [x] Redirigir `/signin` y `/signup` al login administrativo.
- [x] Bloquear la creación de sesiones de roles no permitidos en el endpoint directo de Better Auth.
- [x] Verificar rutas, cabeceras, login, logout, roles y rutas antiguas.
- [x] Ejecutar lint y build.

## Decisiones y supuestos

- Los grupos `(portal)` y `(admin)` conviven bajo `[locale]`; el pathname `/admin` determina el panel y `/` el portal público.
- Se movieron todas las páginas de demostración a `/admin/*` en lugar de eliminarlas, para conservar la plantilla durante el desarrollo.
- El dashboard de `/admin` es provisionalmente el dashboard de e-commerce de TailAdmin; se reemplazará en historias posteriores.
- El guard de rutas se aplica en el layout de servidor, no solo en `proxy.ts`, que sigue ocupándose de i18n.
- Los roles se validan dos veces: en la Server Action y en `databaseHooks.session.create.before` de Better Auth. Así el endpoint directo `/api/auth/sign-in/email` devuelve `403` para roles no permitidos.
- El portal no implementa búsqueda por correlativo ni consulta real de órdenes; eso pertenece a historias posteriores.
- El horario de atención no se inventó: el portal indica consultarlo por WhatsApp.
- Solo existe `src/messages/en.json`; las cadenas nuevas se añadieron bajo el namespace `portal`.

## Verificación ejecutada

- `/`: `200`, contenido del portal y cabeceras de privacidad correctas.
- `/s/token-falso`: `200`, mensaje “No encontramos este seguimiento” y cabeceras correctas.
- `/admin` y `/admin/calendar` sin sesión: `307` a `/admin/login`.
- `/calendar` (ruta antigua): `404`.
- `/signin` y `/signup`: `307` a `/admin/login`.
- `/admin/login` sin sesión: `200`; con sesión válida: `307` a `/admin`.
- Login válido: `200`; `/admin` y `/admin/calendar` con sesión: `200`.
- Logout: `200`; `/admin` después del logout: `307` a `/admin/login`.
- **Limitación de HU-03a cerrada:** el endpoint directo `/api/auth/sign-in/email` devuelve `403` para un usuario con rol no permitido; no se crea la sesión. `/admin` con una sesión de rol inválido redirige a `/admin/login`.
- `npm run lint`: 0 errores y 2 warnings preexistentes (`_data` en los formularios de plantilla).
- `npm run build`: correcto; rutas `/admin/*`, `/s/[token]`, `/` y `/api/auth/[...all]` presentes.
- La comprobación anterior fue HTTP/CLI. La verificación visual en navegador no se ejecutó en esta sesión y queda documentada en [`docs/verificacion-manual-HU-03b.md`](../verificacion-manual-HU-03b.md).
- El usuario de prueba se eliminó al terminar; no se guardaron credenciales en la documentación.

## Preguntas abiertas

- Confirmar si `/admin` será la ruta definitiva del panel.
- Definir la matriz de permisos por rol.
- Precisar la experiencia final del portal cuando exista el modelo de órdenes y tokens.
