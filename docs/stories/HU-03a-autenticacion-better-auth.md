# HU-03a — Inicio de sesión del personal con Better Auth

- **Estado:** completada
- **Fase:** 0 Fundación
- **Completada:** 01/12/2026, tras verificación manual y autorización humana
- **Depende de:** HU-02
- **No incluye:** protección general de rutas (HU-03b) ni modelo de órdenes (HU-05)

## Historia

**Como** personal de CYM, **quiero** iniciar sesión en el panel administrativo con mi correo y contraseña, **para** acceder a las funciones internas según mi rol.

## Criterios de aceptación

- [x] Better Auth está instalado y configurado con el adaptador de Prisma.
- [x] El plugin Admin está activo con los roles `administracion`, `recepcion`, `tecnico`, `caja` y `logistica`.
- [x] El rol del usuario se guarda en la sesión y puede consultarse en el servidor.
- [x] El registro público está deshabilitado.
- [x] Existe un seed que crea un usuario `administracion` usando variables de entorno.
- [x] La página `/admin/login` existe, usa el diseño de autenticación de la plantilla y tiene textos en español.
- [x] El login muestra un error genérico ante credenciales inválidas.
- [x] Cerrar sesión invalida la sesión y redirige al login.
- [x] `npm run lint` y `npm run build` terminan sin errores.
- [x] Verificación manual del flujo completo en navegador y autorización humana para marcar la historia como completada.

## Tareas

- [x] Instalar `better-auth` y `@better-auth/prisma-adapter` (1.7.29, compatible con Prisma 7).
- [x] Configurar `src/lib/auth.ts`, el cliente de roles y el plugin Admin.
- [x] Generar las tablas de Better Auth con la CLI y crear la migración `20261201145720_better_auth`.
- [x] Crear `src/lib/auth-session.ts` para obtener la sesión y el rol actuales.
- [x] Crear el route handler `/api/auth/[...all]`.
- [x] Crear el seed `prisma/seed.ts` y el script `db:seed`.
- [x] Crear el formulario de login con react-hook-form + zod y la Server Action de login.
- [x] Añadir la página `/admin` como destino posterior al login y el cierre de sesión.
- [x] Conectar el cierre de sesión del menú de usuario con Better Auth.
- [x] Documentar las variables nuevas en `.env.example`.
- [x] Ejecutar la migración, el seed, las pruebas de API, lint y build.

## Decisiones y supuestos

- Se usó Better Auth **1.7.29** con `@better-auth/prisma-adapter` y Prisma 7.10.1.
- Los roles de CYM se declararon como roles personalizados del plugin Admin, sin permisos finos todavía. La matriz de permisos queda pendiente de validación con CYM.
- El registro público se deshabilitó con `emailAndPassword.disableSignUp = true`; los usuarios se crean desde el servidor/seed.
- El seed usa `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` y opcionalmente `SEED_ADMIN_ROLE`. No se guardan credenciales reales en la documentación.
- `tsx` se añadió como dependencia de desarrollo para ejecutar el seed; se usa con `--conditions=react-server` para que `server-only` funcione fuera de Next.js.
- `server-only` se añadió como dependencia para que el marcador exista fuera del bundler de Next.js. La CLI de Better Auth se ejecutó temporalmente sin los imports de `server-only` para generar el esquema; no se debe repetir ese paso sin el mismo cuidado.
- El login usa una Server Action con `nextCookies()` para establecer la cookie de sesión; el formulario valida también en el cliente con zod.
- El destino posterior al login es `/admin`. La protección general de rutas administrativas corresponde a HU-03b.
- El endpoint directo `/api/auth/sign-in/email` de Better Auth no aplica la comprobación de rol que hace `loginAction`. Esta limitación y la falta de un guard global se transfieren explícitamente a HU-03b.
- Solo existe `src/messages/en.json` en la plantilla actual; las cadenas nuevas se añadieron allí porque el locale configurado es `en`, aunque el contenido visible está en español.

## Verificación ejecutada

- Migración aplicada: `20261201145720_better_auth`.
- Seed ejecutado: crea/actualiza el usuario administrador con rol `administracion`.
- API: login inválido `401`, registro público `400`, login válido `200`, `/admin` autenticado `200`, logout `200` y sesión posterior `null`.
- `npm run lint`: 0 errores y 2 warnings preexistentes.
- `npm run build`: correcto.
- Pruebas manuales del 01/12/2026: inicio de sesión correcto; la sesión persiste al refrescar y al abrir otra pestaña; cierre de sesión correcto; los roles Recepción y Técnico muestran los comportamientos esperados.
- La prueba manual fue realizada por el usuario y autorizada para cerrar la historia.

## Limitaciones conocidas transferidas a HU-03b

- El endpoint directo `/api/auth/sign-in/email` no aplica la validación de rol de `loginAction`: un usuario con credenciales válidas y un rol no permitido podría obtener una sesión. `/admin` mostraría el estado de rol inválido, pero no existe un guard global que bloquee el resto del panel.
- La protección global de rutas administrativas no está implementada. `(admin)/layout.tsx` no verifica sesión y `/admin` solo muestra un estado sin sesión; las demás rutas de la plantilla siguen públicas.
- HU-03b debe verificar sesión y rol en el servidor (layout/guard), redirigir o denegar el acceso correspondiente y cubrir el endpoint directo de Better Auth. No se implementa nada de esto en HU-03a.

## Preguntas abiertas

- Matriz de permisos por rol (qué puede hacer cada rol).
- Confirmación de que `/admin` será la ruta del panel administrativo definitivo.
- Estrategia de traducciones: la plantilla solo configura `en`; la interfaz de CYM se está escribiendo en español.
- Detalles de implementación de la protección de rutas, redirecciones y cobertura del endpoint directo en HU-03b.
