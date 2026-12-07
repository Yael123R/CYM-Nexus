# HU-05a · Modelo de orden, correlativo y token

- **Estado:** completada
- **Completada:** 06/12/2026
- **Fase:** 1 Recepción
- **Depende de:** HU-02, HU-03b
- **Continúa en:** HU-05b
- **No incluye:** revocación, regeneración, implementación del helper de roles, consulta pública, formulario de nueva orden, comprobante con QR, interfaz, transiciones de estados ni técnico asignado.

## Historia

**Como** personal de recepción, **quiero** que al crear una orden se genere su correlativo visible y su token de seguimiento seguro, **para** persistir la recepción y preparar el QR sin exponer otras órdenes.

## Contexto

El esquema actual solo contiene las tablas de Better Auth. HU-05a incorpora el primer modelo de negocio: la orden de recepción, su correlativo visible y las utilidades para generar el token seguro.

El correlativo es únicamente un identificador visible. La credencial de acceso al seguimiento es el token aleatorio; nunca se consulta una orden usando solo el correlativo.

Esta historia implementa el modelo, la creación transaccional y la infraestructura de pruebas. No expone todavía una ruta o Server Action de creación; HU-05b implementa el helper de autorización y la consulta pública, pero la conexión de la creación ocurre en la historia del formulario. El servicio de creación de HU-05a no importa ni llama a `requireStaffRole`: recibe `actorId` ya resuelto y lo guarda en `createdById`. Quien lo invoque (la acción del formulario, en una historia posterior) llama a `requireStaffRole` y pasa `session.user.id`; `createdById` nunca proviene del cliente.

## Decisiones aprobadas

1. Una orden contiene inicialmente **un solo equipo o parte**. Si CYM confirma que una orden puede recibir varios equipos/componentes, se modelará en una historia posterior.
2. Los datos del cliente se guardan como **snapshot** dentro de la orden.
3. Campos obligatorios: nombre o razón social, documento, WhatsApp, equipo o parte, falla reportada y al menos una condición física.
4. Campos opcionales: correo, marca, modelo, número de serie, observaciones y accesorios.
5. `purchaseDocument` es opcional a nivel de base de datos, pero la validación lo exige cuando `type = GARANTIA_RMA`. Se asume texto libre con longitud máxima de 100 caracteres, pendiente de confirmar con CYM. No se agrega fecha de compra.
6. Los accesorios se modelan como arreglo de enums: Cargador/Cable, Batería, Funda/Maletín y Caja. El arreglo es opcional y puede quedar vacío. Se agrega `accessoriesOther String?` para otros accesorios.
7. El estado físico se modela como arreglo de enums: Buen estado, Rayaduras, Golpes/Fisuras y Faltan tornillos/piezas. Es obligatorio al menos uno y `GOOD` es excluyente: si está presente, no se combina con los demás.
8. El tipo de ingreso se modela con `SERVICIO_TECNICO` y `GARANTIA_RMA`.
9. El estado inicial se modela con `INGRESADO` para Servicio Técnico e `INGRESADO_GARANTIA` para Garantía RMA.
10. La correspondencia tipo→estado inicial se valida **solo al crear**. No se implementa como restricción permanente, porque una garantía puede reclasificarse a Servicio Técnico (`DERIVADO_A_SERVICIO`).
11. El correlativo es global, autoincremental de PostgreSQL, sin reinicio anual y con un mínimo de seis dígitos. Los huecos son normales.
12. Cada orden tiene un solo token activo. Se almacena solo el hash SHA-256 con índice único.
13. El asesor que registra la orden es `createdById`. No existe `responsibleUserId`; el técnico asignado será un campo nullable de la fase 3.
14. `clientWhatsapp` se guarda en E.164. Si el valor tiene 9 dígitos y empieza por `9`, se antepone `+51`; cualquier otro valor debe venir en formato internacional con `+` y solo dígitos. No se completan otros prefijos.
15. `clientDocument` es un solo campo. Se valida como 8 u 11 dígitos numéricos: DNI o RUC. No se valida dígito verificador en esta fase.
16. Las fechas de negocio se almacenan con `timestamptz`. `createdAt` es la fecha de ingreso, automática y no editable; no se agrega `receivedAt`.
17. La tabla `OrderTokenAudit` incluye `sequence Int @unique @default(autoincrement())`, el evento `GENERATED` y se crea en la misma transacción que la orden. Los eventos de una misma orden se ordenan por `sequence`; el orden es fiable porque todos los inserts de auditoría de esa orden ocurren bajo el bloqueo de fila de la orden. HU-05b agrega los eventos `REVOKED` y `REGENERATED`.
18. La base de pruebas se selecciona exclusivamente con `DATABASE_URL_TEST`. El guard no usa `DATABASE_URL` como conexión ni como valor por defecto; solo lo lee para comparar con desarrollo.
19. El guard aborta si `DATABASE_URL_TEST` falta o está vacía, si el nombre de la base no termina en `_test`, o si el trío normalizado host/puerto/base coincide con el de desarrollo. Normaliza `localhost`, `127.0.0.1` y `::1`. No aborta por coincidencia solo de host o solo de puerto.
20. Las pruebas de integración usan el mismo cliente Prisma de pruebas construido con la URL validada, aplican el esquema con `prisma migrate deploy` y limpian con `TRUNCATE TABLE "order_token_audit", "orders" RESTART IDENTITY;` entre pruebas. No envuelven pruebas de concurrencia en transacciones de prueba y se ejecutan en serie, sin paralelismo entre archivos.
21. El servicio de creación de HU-05a no importa ni llama a `requireStaffRole`; recibe `actorId` ya resuelto y lo guarda en `createdById`. La acción del formulario, en una historia posterior, llama a `requireStaffRole` y pasa `session.user.id`. `createdById` nunca proviene del cliente.

### Supuestos pendientes de CYM

No están confirmados; se implementan provisionalmente hasta validación con CYM:

- `purchaseDocument` es texto libre, máximo 100 caracteres.
- Los accesorios son opcionales y el arreglo puede quedar vacío.
- La condición física es obligatoria, con al menos un valor; `GOOD` es excluyente.
- WhatsApp se guarda en E.164; `+51` se antepone solo a 9 dígitos que empiezan por `9`.
- DNI/RUC se validan por longitud de 8 u 11 dígitos numéricos, sin dígito verificador.
- Marca y modelo son opcionales. El número de serie es opcional en general; su obligatoriedad en garantías queda como pregunta abierta, no como requisito.
- La fecha de ingreso es automática y no editable (`createdAt`).
- Revocar y regenerar se permiten en cualquier estado de la orden; el detalle de ese ciclo de vida está en HU-05b.

## Criterios de aceptación

- [x] El modelo `Order` incluye correlativo único y autoincremental, fecha de ingreso, tipo de ingreso, estado inicial, datos del cliente, datos del equipo, accesorios, condición física, observaciones, falla reportada y asesor que registra.
- [x] No existe `responsibleUserId` en `Order`. El asesor que registra se guarda en `createdById`; el técnico asignado queda para la fase 3.
- [x] `createdAt` es la fecha de ingreso, automática y no editable; no existe `receivedAt` en el modelo.
- [x] `purchaseDocument` existe como texto libre opcional con máximo 100 caracteres y la validación lo exige para `GARANTIA_RMA`.
- [x] Los accesorios usan un arreglo de enums opcional y `accessoriesOther` queda como texto opcional.
- [x] La condición física usa un arreglo de enums obligatorio, con al menos un valor; `GOOD` no se combina con otros valores.
- [x] El correlativo se muestra con mínimo seis dígitos (`000001`) y no se reinicia cada año.
- [x] Al crear la orden se genera un token aleatorio de 256 bits (`crypto.randomBytes(32)`, base64url). En la base de datos se guarda solo su hash SHA-256, con índice único. El token en claro nunca se guarda.
- [x] La creación de orden, token y evento `GENERATED` ocurre en una misma transacción.
- [x] `OrderTokenAudit` incluye `sequence` autoincremental único y los eventos se ordenan por esa columna, no por `createdAt`.
- [x] La validación `SERVICIO_TECNICO → INGRESADO` y `GARANTIA_RMA → INGRESADO_GARANTIA` se aplica solo al crear, no como restricción permanente.
- [x] `clientWhatsapp` se normaliza a E.164; `+51` solo se antepone a 9 dígitos que empiezan por `9`; el resto debe venir internacional.
- [x] `clientDocument` se valida como 8 u 11 dígitos numéricos, sin dígito verificador.
- [x] La creación no acepta fecha de ingreso ni `createdById` desde el cliente; el servicio recibe `actorId` ya resuelto y no importa ni llama a `requireStaffRole`.
- [x] La acción del formulario, en una historia posterior, resuelve `requireStaffRole` y pasa `session.user.id` como `actorId`.
- [x] Las utilidades de token no imprimen el token en logs.
- [x] Hay pruebas Vitest unitarias de correlativo, token y validaciones, y pruebas de integración contra PostgreSQL para creación transaccional, persistencia y auditoría de generación.
- [x] El guard aborta si `DATABASE_URL_TEST` falta o está vacía, sin usar `DATABASE_URL` como fallback.
- [x] El guard aborta si el nombre de la base de pruebas no termina en `_test`.
- [x] El guard aborta si el trío normalizado host/puerto/base coincide con el de desarrollo; no aborta por coincidencia solo de host o solo de puerto.
- [x] El guard normaliza `localhost`, `127.0.0.1` y `::1`.
- [x] El cliente Prisma de pruebas recibe exactamente la URL validada por el guard, no `@/lib/prisma`.
- [x] El esquema de pruebas se aplica con `prisma migrate deploy` usando una configuración de Prisma 7 que lee `DATABASE_URL_TEST`.
- [x] `DATABASE_URL_TEST` se carga desde `.env.test`, ignorado por git; `.env.example` solo contiene un marcador vacío, nunca valores reales.
- [x] La limpieza usa `TRUNCATE TABLE "order_token_audit", "orders" RESTART IDENTITY;` solo sobre esas dos tablas y conserva `user`.
- [x] Los usuarios de prueba se crean con Prisma (`user.upsert`) y no con el sign-up deshabilitado.
- [x] Las pruebas de concurrencia no se envuelven en una transacción de prueba.
- [x] Las pruebas de integración contra la misma base se ejecutan en serie, sin paralelismo entre archivos.
- [x] `npm run test`, `npm run lint` y `npm run build` pasan.

## Modelo de datos propuesto

```prisma
enum OrderType {
  SERVICIO_TECNICO
  GARANTIA_RMA
}

enum OrderStatus {
  INGRESADO
  INGRESADO_GARANTIA
}

enum OrderTokenAction {
  GENERATED
  REVOKED
  REGENERATED
}

enum Accessory {
  CHARGER_CABLE
  BATTERY
  CASE_BAG
  BOX
}

enum PhysicalCondition {
  GOOD
  SCRATCHES
  DENTS_CRACKS
  MISSING_PARTS
}

model Order {
  id                     String   @id @default(cuid())
  correlativo            Int      @unique @default(autoincrement())
  type                   OrderType
  status                 OrderStatus
  purchaseDocument       String?  @db.VarChar(100)

  clientName             String
  clientDocument         String
  clientWhatsapp         String
  clientEmail            String?

  equipmentName          String
  equipmentBrand         String?
  equipmentModel         String?
  equipmentSerial        String?

  accessories            Accessory[]        @default([])
  accessoriesOther       String?
  physicalConditions     PhysicalCondition[]

  reportedIssue          String
  observations           String?

  createdById            String
  createdBy              User     @relation("OrderCreatedBy", fields: [createdById], references: [id], onDelete: Restrict)

  trackingTokenHash      String   @unique
  trackingTokenCreatedAt DateTime @default(now()) @db.Timestamptz(3)
  trackingTokenRevokedAt DateTime? @db.Timestamptz(3)
  trackingTokenVersion   Int      @default(1)

  tokenAudit             OrderTokenAudit[]
  createdAt              DateTime @default(now()) @db.Timestamptz(3)
  updatedAt              DateTime @updatedAt @db.Timestamptz(3)

  @@index([createdAt])
  @@index([type])
  @@index([status])
  @@index([createdById])
  @@map("orders")
}

model OrderTokenAudit {
  id           String           @id @default(cuid())
  sequence     Int              @unique @default(autoincrement())
  orderId      String
  order        Order            @relation(fields: [orderId], references: [id], onDelete: Cascade)
  action       OrderTokenAction
  actorId      String
  actor        User             @relation("OrderTokenAuditActor", fields: [actorId], references: [id], onDelete: Restrict)
  tokenVersion Int
  createdAt    DateTime         @default(now()) @db.Timestamptz(3)

  @@index([orderId, sequence])
  @@index([actorId])
  @@map("order_token_audit")
}
```

`User` incorpora las relaciones inversas:

- `ordersCreated Order[] @relation("OrderCreatedBy")`
- `orderTokenAudits OrderTokenAudit[] @relation("OrderTokenAuditActor")`

Correspondencia de enums con las etiquetas del formulario:

| Enum | Etiqueta |
| --- | --- |
| `Accessory.CHARGER_CABLE` | Cargador/Cable |
| `Accessory.BATTERY` | Batería |
| `Accessory.CASE_BAG` | Funda/Maletín |
| `Accessory.BOX` | Caja |
| `PhysicalCondition.GOOD` | Buen estado |
| `PhysicalCondition.SCRATCHES` | Rayaduras |
| `PhysicalCondition.DENTS_CRACKS` | Golpes/Fisuras |
| `PhysicalCondition.MISSING_PARTS` | Faltan tornillos/piezas |

Notas de modelado:

- `orders` y `order_token_audit` evitan el nombre reservado `order`.
- `purchaseDocument` queda nullable en la base, como texto libre de máximo 100 caracteres; la obligatoriedad para `GARANTIA_RMA` es una regla de validación de la aplicación.
- Los accesorios son opcionales y se inicializan vacíos. La condición física es obligatoria y no lleva valor por defecto vacío; se exige al menos un valor y `GOOD` no se combina con otros.
- `createdAt` es la fecha de ingreso; no se agrega `receivedAt`.
- `OrderTokenAudit.sequence` es autoincremental y único. Los eventos de una misma orden se ordenan por `sequence`; es fiable porque los inserts de auditoría de esa orden se hacen bajo el bloqueo de fila de la orden.
- `clientDocument` almacena DNI o RUC en un solo campo; no se agrega tipo de documento.
- `createdById` es el asesor que registra la orden.
- No se modela técnico asignado en esta historia.
- La migración debe ser incremental, revisada antes de aplicarse y sin alterar las tablas de Better Auth.

## Correlativo

- Se genera con `autoincrement()` de PostgreSQL.
- No se acepta desde el formulario ni desde una Server Action.
- Se formatea con una función pura: mínimo seis dígitos; si el número supera `999999`, no se trunca.
- Es global y no se reinicia cada año.
- No se usa como credencial ni como clave de consulta pública.
- Se prueba con `1`, `999999` y `1000000`.

## Generación y hash del token

- Generación: `crypto.randomBytes(32).toString("base64url")`.
- Hash: SHA-256 hexadecimal de 64 caracteres.
- Se almacena solo el hash; el token en claro se devuelve una única vez al crear.
- El token no se guarda en la orden, en la auditoría ni en logs.
- La auditoría `GENERATED` registra acción, actor, versión y fecha; no registra token ni hash.
- No se implementa expiración en esta historia.

## Creación transaccional

- Validar entrada antes de escribir.
- Normalizar WhatsApp a E.164: `+51` solo para 9 dígitos que empiezan por `9`; el resto debe venir internacional.
- Validar documento como 8 u 11 dígitos numéricos.
- Validar `purchaseDocument` como texto libre de máximo 100 caracteres y exigirlo cuando el tipo sea `GARANTIA_RMA`.
- Aceptar accesorios vacíos; exigir al menos una condición física y rechazar `GOOD` combinado con otros valores.
- Validar la correspondencia tipo→estado inicial solo al crear.
- Generar token y hash.
- Crear `Order` y `OrderTokenAudit(GENERATED)` en una transacción.
- No aceptar fecha de ingreso desde el cliente: `createdAt` se genera automáticamente.
- Devolver la orden creada y el token en claro una única vez.
- No exponer todavía una ruta o Server Action de creación; el servicio recibe `actorId` ya resuelto y no llama a `requireStaffRole`. La acción del formulario, en una historia posterior, llama al helper y pasa `session.user.id`.

## Pruebas con Vitest

Vitest y su script `test` todavía no están instalados; se agregan en la implementación. Las pruebas de integración usarán una base PostgreSQL local separada llamada `cym_test`.

### Guard de base de pruebas

El guard es la única puerta de entrada a la base de pruebas:

- Lee `DATABASE_URL_TEST`. Si falta o está vacía, aborta de inmediato; no hay valor por defecto ni fallback a `DATABASE_URL`.
- Lee `DATABASE_URL` solo para comparar con desarrollo. Si falta, aborta porque no puede garantizar que la base de pruebas sea distinta. Nunca la usa para conectar.
- Parsea ambas URLs como URL de PostgreSQL. Si alguna es inválida, aborta sin imprimir la cadena completa ni credenciales.
- Normaliza el host a minúsculas y trata `localhost`, `127.0.0.1`, `::1` y `[::1]` como `localhost`.
- Usa el puerto explícito o `5432` si la URL lo omite.
- Obtiene el nombre de la base del primer segmento del path. Si está vacío, aborta.
- Aborta si el nombre de la base de pruebas no termina en `_test`.
- Compara el trío normalizado `(host, puerto, nombre de base)`. Si coincide con el de desarrollo, aborta. Si solo coincide el host o solo el puerto, continúa.
- Devuelve la URL validada para que el cliente Prisma de pruebas use exactamente esa cadena.

El helper de pruebas debe construir el cliente así, sin importar `@/lib/prisma`:

```ts
const testUrl = assertTestDatabaseUrl(
  process.env.DATABASE_URL_TEST,
  process.env.DATABASE_URL,
);

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: testUrl }),
});
```

### Esquema y configuración de Prisma 7

- `prisma.config.ts` actual usa `DATABASE_URL` para desarrollo.
- La URL real de pruebas vive en `.env.test`, archivo ignorado por git (`.gitignore` ya ignora `.env*`). No se versiona y no se coloca en `.env.example` con valores reales; `.env.example` solo puede listar `DATABASE_URL_TEST=` como marcador vacío.
- Se agrega `prisma.test.config.ts`, que carga `.env.test` con `dotenv.config({ path: ".env.test" })`, lee exclusivamente `DATABASE_URL_TEST`, sin fallback, y conserva `schema: "prisma/schema.prisma"` y `migrations.path: "prisma/migrations"`.
- El setup de integración carga `.env` solo para que el guard compare `DATABASE_URL`, y `.env.test` para `DATABASE_URL_TEST`. La conexión del cliente y del CLI usa únicamente `DATABASE_URL_TEST`.
- El esquema de pruebas se aplica con `npx prisma migrate deploy --config prisma.test.config.ts`. No se usa `prisma migrate dev` contra `cym_test`.
- La misma variable validada por el guard es la que recibe el cliente Prisma de pruebas; así se evita validar una URL y conectar otra.
- Los usuarios de prueba se crean directamente con Prisma (`user.upsert` por email) con `id`, `name`, `email` único, `emailVerified`, `role` (`administracion` o `recepcion`) y `banned: false`. No se usa el sign-up de Better Auth, que está deshabilitado. Las pruebas de creación/auditoría no necesitan sesión; las de `requireStaffRole` en HU-05b definirán su propio helper de sesión. La limpieza no borra `user`.

### Limpieza y ejecución

- La limpieza entre pruebas usa `TRUNCATE TABLE "order_token_audit", "orders" RESTART IDENTITY;` únicamente sobre esas dos tablas. No incluye `user` ni otras tablas; al listar ambas tablas no se necesita `CASCADE`.
- Las pruebas de concurrencia no se envuelven en `prisma.$transaction` ni en una transacción de prueba; necesitan confirmar operaciones reales y limpiarse después con ese `TRUNCATE`.
- Se separan `vitest.config.ts` para unitarias y `vitest.config.integration.ts` para integración. Esta última usa `fileParallelism: false`, `sequence.concurrent: false` y un solo worker; las unitarias pueden mantener paralelismo.
- Si una prueba falla y deja datos, la limpieza debe ser idempotente y ejecutarse también antes de la siguiente prueba.

Pruebas unitarias:

- Formato del correlativo con `1`, `999999` y `1000000`.
- Token de 256 bits, base64url, único y con hash SHA-256 estable.
- El token en claro no se almacena ni se incluye en la auditoría.
- Normalización de WhatsApp: `+51` solo para 9 dígitos que empiezan por `9`; rechaza otros formatos sin `+`.
- Validación de documento: 8 u 11 dígitos numéricos; rechaza letras y longitudes distintas.
- Regla de `purchaseDocument`: texto libre, máximo 100 caracteres, y obligatorio para `GARANTIA_RMA`.
- Accesorios opcionales: acepta arreglo vacío.
- Condición física obligatoria: rechaza arreglo vacío y rechaza `GOOD` combinado con otros valores.
- Correspondencia tipo→estado inicial.
- Guard: falta/vacío, nombre sin `_test`, trío idéntico, coincidencia solo de host, coincidencia solo de puerto y variantes de `localhost`.

Pruebas de integración:

- Creación de orden con correlativo, estado inicial, token y evento `GENERATED`.
- `createdAt` se genera automáticamente y no se acepta una fecha de ingreso enviada por el cliente.
- Persistencia de accesorios vacíos y de condiciones físicas válidas.
- El token en claro no se guarda en la base.
- El correlativo no funciona como token.
- El usuario de prueba se crea con Prisma y la limpieza conserva `user`.
- La creación falla si el guard rechaza la configuración de prueba.
- Que el cliente Prisma de pruebas haya usado la URL validada por el guard.

## Orden de implementación

1. Base de pruebas: Vitest, scripts, `prisma.test.config.ts`, guard, `cym_test`, `migrate deploy`, limpieza y ejecución serial. Detenerse para aprobación.
2. Utilidades puras de correlativo, token y hash, con pruebas unitarias. Detenerse para aprobación.
3. Enums, `Order`, `OrderTokenAudit`, relaciones y migración con `prisma migrate dev --create-only`. Revisar el SQL y detenerse antes de aplicarlo.
4. Validaciones de cliente, equipo, tipo, estado, `purchaseDocument`, accesorios y estado físico. Detenerse para aprobación.
5. Creación transaccional con token y evento `GENERATED`, recibiendo `actorId` ya resuelto, más pruebas de integración. Detenerse para aprobación.
6. Verificación final, `docs/progress.md` y cierre de la historia con autorización humana.

## Tareas

- [x] Las preguntas abiertas no bloquean la implementación; se resuelven con CYM en paralelo.
- [x] Documentar `DATABASE_URL_TEST` en `.env.example` solo como marcador vacío; la URL real vive en `.env.test`, ignorado por git.
- [x] Instalar y configurar Vitest, sus scripts, `prisma.test.config.ts`, la base `cym_test` y el guard estricto.
- [x] Verificar el guard con `DATABASE_URL_TEST` ausente/vacía, base sin `_test`, trío idéntico a desarrollo, coincidencia solo de host, coincidencia solo de puerto y variantes de `localhost`.
- [x] Comprobar que el cliente Prisma de pruebas usa exactamente la URL devuelta por el guard.
- [x] Configurar `prisma migrate deploy` para `cym_test`, la limpieza con `TRUNCATE` solo de `orders` y `order_token_audit`, y la ejecución serial de integración.
- [x] Crear los usuarios de staff de prueba con Prisma (`user.upsert`) y conservar `user` durante la limpieza.
- [x] Crear la función de formato del correlativo y sus pruebas.
- [x] Crear las utilidades de generación y hash del token y sus pruebas.
- [x] Añadir enums, `Order`, `OrderTokenAudit` y relaciones en `prisma/schema.prisma`.
- [x] Generar la migración con `prisma migrate dev --create-only`, revisar el SQL y detenerse antes de aplicarla; verificar que `physicalConditions` no admita `NULL`. Documentar como opción, no obligatoria, un `CHECK` de al menos un elemento.
- [x] Crear la validación de cliente, equipo, tipo, estado, `purchaseDocument`, accesorios y estado físico.
- [x] Implementar la creación transaccional con token y evento `GENERATED`, recibiendo `actorId` ya resuelto y sin importar `requireStaffRole`.
- [x] Ejecutar las pruebas de integración contra `cym_test`, sin transacciones de prueba en concurrencia.
- [x] Ejecutar `npm run test`, `npm run lint` y `npm run build`.
- [x] Actualizar `docs/progress.md` y marcar la historia como completada solo con autorización humana.

## Fuera de alcance

- Revocación y regeneración del token.
- Implementación del helper `requireStaffRole`.
- Consulta pública por token.
- Formulario de nueva orden y comprobante con QR.
- Interfaz de cualquier tipo.
- Técnico asignado.
- Transiciones y estados de las fases 3 y 4.
- Múltiples equipos por orden.
- Notificaciones por WhatsApp.
- Expiración automática de tokens.

## Decisiones y supuestos

- Se usa un snapshot de cliente y equipo; no se normalizan entidades todavía.
- Una orden tiene un solo equipo o parte en esta fase.
- El estado se asigna al crear y debe corresponder al tipo de ingreso; la regla no es una restricción permanente.
- El correlativo es global, continuo y con huecos permitidos.
- El token activo vive en `Order`; la auditoría de generación vive en `OrderTokenAudit`.
- `createdById` usa `onDelete: Restrict` para conservar trazabilidad.
- El servicio de creación recibe `actorId` ya resuelto; no importa `requireStaffRole`. La conexión con la sesión autenticada ocurre en la acción del formulario.
- El actor de auditoría es obligatorio y usa `onDelete: Restrict` para conservar la identidad del usuario. Los usuarios del personal se desactivan, no se eliminan.
- `clientDocument` se valida por longitud y dígitos (8 u 11), sin dígito verificador, como supuesto pendiente de CYM.
- WhatsApp se guarda en E.164; `+51` solo para 9 dígitos que empiezan por `9`, como supuesto pendiente de CYM.
- `purchaseDocument` se asume texto libre de máximo 100 caracteres, pendiente de CYM.
- Accesorios opcionales; condición física obligatoria con `GOOD` excluyente.
- Marca y modelo son opcionales. La obligatoriedad del número de serie en garantías queda como pregunta abierta, no como requisito.
- La fecha de ingreso es automática y no editable (`createdAt`).
- `OrderTokenAudit.sequence` es autoincremental y ordena los eventos; el orden es fiable porque los inserts de una misma orden ocurren bajo el bloqueo de fila de esa orden.
- Vitest será una dependencia de desarrollo y las pruebas de integración usarán `cym_test` mediante `DATABASE_URL_TEST` cargado desde `.env.test`, ignorado por git.
- `DATABASE_URL` se usa solo como referencia de desarrollo para el guard; nunca como conexión de pruebas ni como fallback.
- El esquema de pruebas se aplica con `prisma migrate deploy` y `prisma.test.config.ts`; no se usa `prisma migrate dev` sobre `cym_test`.
- La limpieza usa `TRUNCATE TABLE "order_token_audit", "orders" RESTART IDENTITY;` solo sobre esas dos tablas; no borra `user`.
- Las pruebas de integración se ejecutan en serie y no se envuelven en una transacción que envuelva la prueba.

## Preguntas abiertas

1. ¿El número de serie es obligatorio en garantías? Queda como pregunta para CYM; no se implementa como requisito.

## Verificación requerida

- Pruebas automatizadas de correlativo, token, creación transaccional, validaciones y auditoría de generación.
- Pruebas de `purchaseDocument` (máximo 100), accesorios opcionales, condición física obligatoria con `GOOD` excluyente, WhatsApp y documento.
- Pruebas de `createdAt` automático y de que no se acepta fecha de ingreso desde el cliente.
- Confirmación de que el servicio de creación recibe `actorId` y no importa ni llama a `requireStaffRole`; la conexión con la sesión queda en la historia del formulario.
- Evidencia de que `OrderTokenAudit.sequence` ordena los eventos y de que no se usa `createdAt` para ordenar.
- Pruebas del guard: `DATABASE_URL_TEST` ausente/vacía, base sin `_test`, trío idéntico, coincidencia solo de host, coincidencia solo de puerto y `localhost`/`127.0.0.1`/`::1`.
- Evidencia de que `DATABASE_URL_TEST` se carga desde `.env.test` ignorado y de que el cliente Prisma usa la URL validada.
- Evidencia de que el esquema se aplicó con `prisma migrate deploy` sobre `cym_test`.
- Evidencia de limpieza con `TRUNCATE ... RESTART IDENTITY` solo de `orders` y `order_token_audit`, conservando `user`.
- Evidencia de creación de usuarios de prueba con Prisma y de ejecución serial de las pruebas de integración.
- Confirmación de que las pruebas de concurrencia no están envueltas en una transacción de prueba.
- Confirmación de que el token no aparece en logs.
- `npm run test`, `npm run lint` y `npm run build` sin errores.
- Revisión manual de la migración antes de aplicarla.
- Autorización humana para marcar la historia como completada.
