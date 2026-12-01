# HU-02 — PostgreSQL y Prisma conectados

- **Estado:** completada
- **Fase:** 0 Fundación
- **Depende de:** HU-01

## Historia

**Como** desarrollador, **quiero** Prisma conectado a una base PostgreSQL local, **para** persistir datos reales en lugar de mocks.

## Criterios de aceptación

- [x] Existe `docker-compose.yml` con un servicio PostgreSQL para desarrollo (volumen persistente, puerto configurable, credenciales leídas del entorno). Los pasos para levantarlo están en el README, en comandos válidos para PowerShell.
- [x] Prisma está instalado y configurado siguiendo la guía vigente de Prisma para Next.js (config file y adaptador de driver).
- [x] `DATABASE_URL` aparece en `.env.example` con un valor de ejemplo no sensible.
- [x] `prisma migrate dev` se ejecuta sin errores y crea la base.
- [x] Existe un cliente Prisma reutilizable (singleton) en `src/lib`, seguro frente al hot reload de Next.js.
- [x] Scripts en `package.json` para generar el cliente, migrar y abrir Prisma Studio.
- [x] `npm run build` y `npm run lint` siguen sin errores.

## Tareas

- [x] Instalar `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg` y `dotenv` (Prisma 7.10.1 estable).
- [x] Crear `prisma/schema.prisma` y `prisma.config.ts`.
- [x] Crear `docker-compose.yml` con PostgreSQL 18 y volumen persistente.
- [x] Configurar `.env` (ignorado) y `.env.example`.
- [x] Crear el singleton `src/lib/prisma.ts` con el adapter de PostgreSQL.
- [x] Añadir scripts `db:generate`, `db:migrate` y `db:studio`.
- [x] Añadir `prebuild` para generar el cliente antes de `npm run build`.
- [x] Proteger `src/lib/prisma.ts` con `server-only`.
- [x] Documentar los pasos en el README con PowerShell.
- [x] Ejecutar `prisma migrate dev` y verificar la base con una consulta de solo lectura usando el cliente de la app.
- [x] Verificar lint y build; actualizar la documentación.

## Decisiones y supuestos

- Se usó **PostgreSQL 18 local** (instalado con winget, servicio `postgresql-x64-18`, puerto 5432), no Docker: el entorno no tenía Docker disponible. El `docker-compose.yml` queda igualmente listo para quien prefiera el contenedor.
- Se eligió **Prisma 7.10.1 estable** en lugar de `8.0.0-rc.36` (release candidate): la configuración vigente (`prisma.config.ts` + driver adapter) ya está disponible en 7 y es la opción estable.
- El cliente generado se emite en `src/generated/prisma` y queda en `.gitignore`; ESLint también lo excluye.
- En PostgreSQL 18+ el volumen de Docker se monta en `/var/lib/postgresql` (cambio respecto a versiones anteriores).
- `prisma migrate dev` creó la base `cym_dev`; no generó archivos de migración porque el esquema aún no tiene modelos (el modelo de órdenes llega en HU-05).
- `DATABASE_URL` de ejemplo usa el placeholder `change_me`; el archivo `.env` real (ignorado) conserva las credenciales locales.
- Docker Compose publica `5433` por defecto para no chocar con PostgreSQL nativo en `5432`; sigue siendo configurable con `POSTGRES_PORT`. Su contraseña por defecto es el placeholder `change_me`.
- `prebuild` ejecuta `prisma generate`, por lo que `npm run build` no depende de un cliente generado previamente. `prisma generate` funciona sin `DATABASE_URL`; los comandos que requieren conexión fallan con un error explícito si falta.
- `src/lib/prisma.ts` importa `server-only`; `prisma.config.ts` es el único punto que carga `.env` con `dotenv` para la CLI.

## Fuera de alcance

- Modelar órdenes, estados o garantías (HU-05 y fases 3/4).
- Tablas de autenticación (HU-03a).
- Despliegue o hosting de la base de datos.
