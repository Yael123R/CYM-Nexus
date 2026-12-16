# CYM Nexus

Sistema de Servicio Técnico y Garantías (RMA) para **CYM Computadoras e Ingeniería SAC**, taller ubicado en Trujillo, Perú.

CYM Nexus centraliza la recepción de equipos, el seguimiento interno de las órdenes y la consulta pública del avance mediante un enlace privado o un código QR. El cliente no necesita crear una cuenta ni recordar contraseñas.

## Entornos

| Entorno     | URL                                   |
| ----------- | ------------------------------------- |
| Producción  | https://cym-nexus.vercel.app          |
| Demo        | https://cym-nexus-demo.vercel.app     |
| Repositorio | https://github.com/Yael123R/CYM-Nexus |

La demo utiliza datos ficticios y credenciales independientes. No debe usarse con información real de clientes.

## Descripción

El sistema tiene dos experiencias diferenciadas:

- **Portal público:** lobby informativo en `/` y seguimiento de una orden en `/s/[token]`. El acceso se realiza con el enlace privado o el QR entregado al crear la orden.
- **Panel administrativo:** acceso del personal en `/admin/login` para registrar órdenes, consultar la operación, actualizar estados y gestionar los enlaces de seguimiento.

El portal público no permite buscar órdenes por correlativo, DNI/RUC ni nombre. El correlativo es solo un identificador visible; la credencial de consulta es el token del enlace.

## Funcionalidades

### Portal público

- Lobby de presentación en `/`, con acceso del personal y explicación del seguimiento.
- Consulta de una orden en `/s/[token]` mediante el token privado.
- Stepper con el avance de la orden, estado actual, fecha de ingreso y fecha de la última actualización.
- Resumen del equipo, falla reportada, siguiente paso y datos de contacto del taller.
- Página no indexable y sin caché: `noindex, nofollow` y `Cache-Control: no-store`.
- Respuesta genérica e idéntica para tokens inexistentes, inválidos, revocados o de órdenes eliminadas.
- El portal no expone nombre del cliente, documento, WhatsApp, correo, número de serie ni observaciones internas.

### Panel administrativo

- Login con correo y contraseña en `/admin/login`. El registro público está deshabilitado.
- Dashboard operativo con órdenes activas, servicio técnico, garantías RMA, órdenes listas para entrega, entregadas, total y últimas órdenes.
- Listado en `/admin/ordenes` con búsqueda por correlativo, nombre del cliente, documento o serie del equipo; filtros por tipo y estado; paginación en servidor.
- Alta de órdenes en `/admin/orders/new` para servicio técnico y garantía RMA.
- Comprobante imprimible en `/admin/ordenes/[id]/comprobante`, con QR y enlace de seguimiento.
- Detalle de la orden en `/admin/ordenes/[id]`, con datos del cliente, equipo, accesorios, condiciones físicas, falla y observaciones.
- Avance de estado transaccional y con control de concurrencia.
- Copia, revocación y regeneración del enlace de seguimiento.
- Baja lógica de órdenes exclusiva para `superadmin`; al eliminar una orden con enlace activo, el token se revoca.
- Auditoría de generación, revocación y regeneración del token.

## Seguridad del seguimiento público

- El token se genera con 32 bytes aleatorios y se codifica en base64url.
- En la base de datos se guarda el hash SHA-256 para localizar la orden.
- También se conserva una copia cifrada con AES-256-GCM para que el personal pueda recuperar el enlace cuando sea necesario.
- El token se puede revocar y regenerar. Al regenerarlo, el token anterior deja de funcionar.
- Las operaciones sobre el token quedan registradas en `OrderTokenAudit`.
- Los tokens no deben registrarse en logs ni compartirse fuera de los canales autorizados.
- La consulta pública solo selecciona los campos expresamente autorizados.

## Arquitectura y tecnologías

| Área                 | Implementación                                 |
| -------------------- | ---------------------------------------------- |
| Framework            | Next.js 16 con App Router                      |
| UI                   | React 19, TypeScript estricto, Tailwind CSS 4  |
| Componentes          | Base UI y `class-variance-authority`           |
| Base de datos        | PostgreSQL con Prisma 7 y `@prisma/adapter-pg` |
| Autenticación        | Better Auth con plugin Admin                   |
| Validación           | Zod y `react-hook-form`                        |
| Internacionalización | `next-intl` 4                                  |
| Pruebas              | Vitest, con pruebas unitarias y de integración |
| QR                   | `qrcode`                                       |
| Tablas               | TanStack Table                                 |

Notas de implementación:

- Las lecturas se resuelven en Server Components y las escrituras mediante Server Actions.
- La sesión y el rol se verifican en el servidor. El middleware de `next-intl` no es el mecanismo de autorización.
- Los route groups reales son `(portal)`, `(admin)` y `(full-width-pages)`. El handler de Better Auth vive en `src/app/api/auth/[...all]`.
- La configuración de `next-intl` usa `localePrefix: "never"`, por lo que las URLs no llevan prefijo de idioma. El locale técnico configurado es `en` y la interfaz de CYM está redactada en español.
- El cliente de Prisma se genera en `src/generated/prisma` y no se versiona.

### Modelo de datos principal

- `User`, `Session`, `Account` y `Verification`: autenticación y sesiones de Better Auth.
- `Order`: datos del cliente, equipo, accesorios, condiciones, falla, estado, token de seguimiento y baja lógica.
- `OrderTokenAudit`: historial de generación, revocación y regeneración de tokens.

### Caminos y estados

El modelo distingue dos tipos de orden:

| Camino           | Secuencia de estados                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| Servicio técnico | `INGRESADO` → `EN_DIAGNOSTICO` → `EN_REPARACION` → `LISTO_PARA_ENTREGA` → `ENTREGADO`                   |
| Garantía RMA     | `INGRESADO_GARANTIA` → `EVALUACION_GARANTIA` → `ENVIADO_A_STA` → `LISTO_ENTREGA_GARANTIA` → `ENTREGADO` |

`ENTREGADO` es el estado terminal compartido. El avance actual es provisional: no modela todavía cotizaciones, pagos, resoluciones RMA, reingresos ni el resto de reglas de las fases 3 y 4 del proyecto.

## Estructura del proyecto

```text
src/
├── app/
│   ├── [locale]/
│   │   ├── (portal)/              # Lobby y seguimiento público
│   │   ├── (admin)/               # Panel administrativo protegido
│   │   └── (full-width-pages)/    # Login y páginas sin shell
│   └── api/auth/[...all]/         # Handler de Better Auth
├── components/
│   ├── ui/                        # Primitivas de interfaz
│   ├── portal/                    # Componentes del portal público
│   └── main/                      # Órdenes y dashboard operativo
├── lib/
│   ├── auth-*.ts                  # Sesión, roles y acciones de auth
│   ├── orders/                    # Dominio, tokens y consultas de órdenes
│   └── demo/                      # Configuración del entorno demo
├── messages/en.json               # Mensajes de la interfaz
├── i18n/                          # Configuración de next-intl
└── generated/prisma/              # Cliente Prisma generado (no versionado)

prisma/
├── schema.prisma
├── migrations/
├── seed.ts                        # Usuario administrador inicial
└── seed-demo.ts                   # Usuarios y órdenes ficticias

scripts/start-demo.mjs             # Arranque con la base demo
docs/                              # Plan, progreso y guion de demostración
```

El árbol conserva algunas vistas de demostración no utilizadas por el producto; sus rutas están redirigidas a `/admin` y no forman parte del flujo operativo.

## Requisitos previos

- Node.js **20.9.0 o superior**.
- npm.
- PostgreSQL local o Docker para levantar una instancia de desarrollo.
- Git.

## Instalación y configuración local

1. Clona el repositorio:

   ```powershell
   git clone https://github.com/Yael123R/CYM-Nexus.git
   Set-Location CYM-Nexus
   ```

2. Instala las dependencias:

   ```powershell
   npm install
   ```

3. Crea tu archivo de entorno a partir del ejemplo:

   ```powershell
   Copy-Item .env.example .env
   ```

   Completa los valores en `.env`. No versiones `.env` ni compartas sus secretos.

4. Configura PostgreSQL.

   **Opción A — PostgreSQL local:** usa una instancia disponible y define `DATABASE_URL` con la base de desarrollo.

   **Opción B — Docker Compose:**

   ```powershell
   docker compose up -d
   ```

   El contenedor publica el puerto `5433` por defecto para no chocar con PostgreSQL nativo en `5432`. Si usas Docker, ajusta `DATABASE_URL` al puerto y credenciales del contenedor.

5. Genera el cliente de Prisma y aplica las migraciones:

   ```powershell
   npm run db:generate
   npm run db:migrate
   ```

6. Define el administrador inicial en `.env` y ejecuta el seed:

   ```powershell
   npm run db:seed
   ```

   El seed es idempotente: si el usuario ya existe, actualiza su rol. Para crear el administrador requiere `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD`; `SEED_ADMIN_ROLE` es opcional y por defecto es `superadmin`.

7. Inicia la aplicación:

   ```powershell
   npm run dev
   ```

   Abre `http://localhost:3000` para el portal público y `http://localhost:3000/admin/login` para el panel.

### QR desde un teléfono

Para que el QR funcione desde otro dispositivo, `APP_BASE_URL` debe apuntar a una URL accesible desde la red local, por ejemplo la IP del equipo y el puerto real de la instancia. `localhost` no funciona desde un teléfono.

Si cambias la IP o el puerto, reinicia la aplicación y vuelve a copiar o imprimir el enlace/QR. Los códigos emitidos con una URL anterior no sirven fuera de esa configuración.

## Variables de entorno

Copia `.env.example` como base. No incluyas valores reales en este README ni en el repositorio.

### Aplicación y base de datos

| Variable                        | Propósito                                                                                                                           |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                  | Cadena de conexión PostgreSQL usada por la aplicación y los comandos de Prisma.                                                     |
| `DATABASE_URL_TEST`             | Base exclusiva para pruebas de integración. Se configura en `.env.test`, debe terminar en `_test` y ser distinta de `DATABASE_URL`. |
| `BETTER_AUTH_SECRET`            | Secreto de firma de Better Auth. Es obligatorio para iniciar la autenticación.                                                      |
| `BETTER_AUTH_URL`               | URL canónica de Better Auth. Si no se define, la aplicación usa `APP_BASE_URL`.                                                     |
| `APP_BASE_URL`                  | URL pública base para construir los enlaces y QR de seguimiento. Debe ser accesible desde el dispositivo del cliente.               |
| `TRACKING_TOKEN_ENCRYPTION_KEY` | Clave base64 de 32 bytes para cifrar y recuperar los tokens de seguimiento. Es necesaria para crear, regenerar y recuperar enlaces. |

Genera los secretos con un generador criptográfico. Para la clave de cifrado, el valor debe decodificar exactamente a 32 bytes.

### Seed del administrador

| Variable              | Propósito                                                                              |
| --------------------- | -------------------------------------------------------------------------------------- |
| `SEED_ADMIN_NAME`     | Nombre del administrador inicial. Tiene valor por defecto.                             |
| `SEED_ADMIN_EMAIL`    | Correo del administrador inicial. Obligatorio para el seed.                            |
| `SEED_ADMIN_PASSWORD` | Contraseña del administrador inicial. Obligatoria y de al menos 8 caracteres.          |
| `SEED_ADMIN_ROLE`     | Rol inicial. Valores permitidos: `personal` o `superadmin`. Por defecto: `superadmin`. |

### Demo

| Variable                   | Propósito                                                                           |
| -------------------------- | ----------------------------------------------------------------------------------- |
| `DEMO_SEED_ENABLED`        | Debe ser `true` para habilitar la configuración y el seed demo.                     |
| `DEMO_SEED_DATABASE_URL`   | URL de la base demo. El nombre de la base debe ser exactamente `cym_demo`.          |
| `DEMO_SUPERADMIN_NAME`     | Nombre del superadministrador demo. Tiene valor por defecto.                        |
| `DEMO_SUPERADMIN_EMAIL`    | Correo del superadministrador demo. Obligatorio.                                    |
| `DEMO_SUPERADMIN_PASSWORD` | Contraseña del superadministrador demo. Obligatoria y de al menos 12 caracteres.    |
| `DEMO_PERSONAL_NAME`       | Nombre del usuario de personal demo. Tiene valor por defecto.                       |
| `DEMO_PERSONAL_EMAIL`      | Correo del usuario de personal demo. Obligatorio y distinto del superadministrador. |
| `DEMO_PERSONAL_PASSWORD`   | Contraseña del usuario de personal demo. Obligatoria y de al menos 12 caracteres.   |

### Docker Compose

| Variable            | Propósito                                                |
| ------------------- | -------------------------------------------------------- |
| `POSTGRES_USER`     | Usuario del contenedor PostgreSQL.                       |
| `POSTGRES_PASSWORD` | Contraseña del contenedor PostgreSQL.                    |
| `POSTGRES_DB`       | Nombre de la base creada por el contenedor.              |
| `POSTGRES_PORT`     | Puerto publicado por el contenedor. Por defecto: `5433`. |

## Comandos disponibles

### Desarrollo y producción

| Comando              | Descripción                                                             |
| -------------------- | ----------------------------------------------------------------------- |
| `npm run dev`        | Inicia Next.js en modo desarrollo.                                      |
| `npm run dev:demo`   | Inicia desarrollo usando la configuración de demo y la base `cym_demo`. |
| `npm run build`      | Compila la aplicación; `prebuild` ejecuta `prisma generate`.            |
| `npm run start`      | Inicia la aplicación compilada.                                         |
| `npm run start:demo` | Inicia la aplicación compilada con la base demo.                        |
| `npm run lint`       | Ejecuta ESLint.                                                         |

### Pruebas y TypeScript

| Comando                    | Descripción                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `npm test`                 | Ejecuta las pruebas unitarias con Vitest.                                                                    |
| `npm run test:unit`        | Alias de las pruebas unitarias.                                                                              |
| `npm run test:integration` | Aplica migraciones a la base de pruebas y ejecuta las pruebas de integración en serie. Requiere `.env.test`. |
| `npx tsc --noEmit`         | Verifica TypeScript sin generar archivos. No hay un script npm dedicado.                                     |

### Prisma y base de datos

| Comando                   | Descripción                                                                 |
| ------------------------- | --------------------------------------------------------------------------- |
| `npm run db:generate`     | Genera el cliente de Prisma.                                                |
| `npm run db:migrate`      | Aplica migraciones en desarrollo con `prisma migrate dev`.                  |
| `npm run db:seed`         | Crea o actualiza el administrador inicial.                                  |
| `npm run db:studio`       | Abre Prisma Studio.                                                         |
| `npm run db:test:migrate` | Aplica migraciones a la base de pruebas.                                    |
| `npm run db:demo:migrate` | Aplica migraciones a la base demo. Requiere la configuración demo completa. |
| `npm run db:seed:demo`    | Crea o verifica usuarios y órdenes ficticias en `cym_demo`.                 |

## Roles y acceso

El registro público está deshabilitado. Los usuarios se crean mediante el seed o desde el servidor.

| Rol          | Acceso                                                                                                           |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `personal`   | Dashboard, listado, detalle, comprobante, alta de órdenes, avance de estado y gestión del enlace de seguimiento. |
| `superadmin` | Todo lo anterior más la baja lógica de órdenes.                                                                  |

No existe todavía una interfaz para crear usuarios, asignar roles, desactivar cuentas o invalidar sesiones. La autorización se valida en el servidor mediante la sesión y el rol vigente en la base de datos.

## Flujo de seguimiento público

1. El personal registra una orden y el sistema genera un token aleatorio de 32 bytes.
2. Se guarda el hash SHA-256 del token para la consulta pública y una copia cifrada para recuperación interna.
3. El comprobante muestra un QR y un enlace con el formato `APP_BASE_URL/s/<token>`.
4. El cliente abre el enlace o escanea el QR. El servidor busca la orden por el hash y comprueba que el token esté activo.
5. El portal muestra solo la información autorizada de la orden.
6. Desde el detalle administrativo se puede copiar el enlace, revocarlo o regenerarlo.
7. Si el token es inválido, inexistente, revocado o pertenece a una orden eliminada, el portal devuelve el mismo mensaje genérico.

El QR se genera en el navegador a partir de la URL de seguimiento. No hay envío automático de mensajes por WhatsApp; el portal solo ofrece el canal de contacto configurado.

## Producción y demo

| Aspecto       | Producción                               | Demo                                      |
| ------------- | ---------------------------------------- | ----------------------------------------- |
| URL           | https://cym-nexus.vercel.app             | https://cym-nexus-demo.vercel.app         |
| Código        | El mismo repositorio                     | El mismo repositorio                      |
| Base de datos | Base operativa configurada en el entorno | `cym_demo`, aislada                       |
| Datos         | Datos operativos                         | Datos ficticios creados por el seed demo  |
| Arranque      | `npm run build` y `npm run start`        | `npm run dev:demo` o `npm run start:demo` |
| Migraciones   | Flujo de Prisma del entorno              | `npm run db:demo:migrate`                 |
| Seed          | `npm run db:seed`                        | `npm run db:seed:demo`                    |

La demo está diseñada para presentaciones y pruebas. El seed demo:

- Exige `DEMO_SEED_ENABLED=true`.
- Solo acepta una base llamada `cym_demo`.
- Se bloquea cuando `NODE_ENV=production`.
- Es idempotente: no duplica usuarios ni órdenes.
- No debe ejecutarse contra la base de desarrollo ni contra producción.

Las credenciales de demo y producción deben permanecer en los archivos de entorno o en el gestor de secretos correspondiente. No se incluyen en este README.

## Despliegue

- Ejecuta `npm run build` para compilar. El script `prebuild` genera el cliente de Prisma.
- Configura en la plataforma las variables de aplicación y base de datos indicadas arriba.
- Usa una URL pública HTTPS en `APP_BASE_URL` y `BETTER_AUTH_URL`.
- Aplica las migraciones de Prisma antes de arrancar una versión nueva.
- No ejecutes el seed demo en producción.
- El repositorio no versiona `vercel.json`, workflows de CI/CD ni credenciales de la plataforma. La configuración de despliegue vive fuera del repositorio.

## Verificación recomendada

Antes de integrar cambios:

```powershell
npm test
npm run test:integration
npx tsc --noEmit
npm run lint
npm run build
```

Las pruebas de integración requieren una base de pruebas dedicada y el archivo `.env.test` configurado. El build no aplica migraciones; solo genera el cliente de Prisma y compila la aplicación.

## Alcance actual y límites

Implementado:

- Portal público con lobby y seguimiento por token/QR.
- Panel administrativo con login, dashboard, listado, detalle, alta, comprobante y avance de estados.
- Dos caminos de orden: servicio técnico y garantía RMA.
- Ciclo de vida del token con hash, cifrado, revocación, regeneración y auditoría.
- Baja lógica exclusiva para `superadmin`.
- Seed de administrador y seed de demostración aislado.

Todavía no implementado o no modelado:

- Gestión de usuarios y roles desde la interfaz.
- Rate limiting específico para `/s/[token]`.
- Cotizaciones, pagos, caja, liquidaciones y comprobantes fiscales.
- Reglas completas de las fases 3 y 4 (diagnóstico, reparación, resoluciones RMA, nota de crédito y reingresos).
- Notificaciones automáticas por WhatsApp.
- Perfil de usuario y centro de alertas como funcionalidades del producto.
- Multilenguaje: la configuración técnica solo tiene el locale `en`; la interfaz CYM está en español.
- Consulta pública por correlativo, DNI/RUC o nombre. El acceso es exclusivamente por token.

## Documentación interna

- [Plan del proyecto](./docs/plan.md)
- [Progreso y decisiones](./docs/progress.md)
- [Guion de demostración](./docs/demo-script.md)

## Licencia

Consulta el archivo [`LICENSE`](./LICENSE) del repositorio para los términos aplicables.
