# HU-05b · Ciclo de vida del token y consulta pública

- **Estado:** completada
- **Completada:** 06/12/2026
- **Fase:** 1 Recepción
- **Depende de:** HU-05a
- **Requiere de HU-05a:** columna secuencial `OrderTokenAudit.sequence` para ordenar los eventos de auditoría.
- **No incluye:** interfaz de revocación/regeneración, función administrativa de usuarios, formulario de nueva orden, comprobante con QR, portal con Stepper, notificaciones, transiciones de estados ni reasignación de técnico.

## Historia

**Como** personal autorizado, **quiero** revocar y regenerar tokens de seguimiento y que el portal consulte una orden únicamente con el token, **para** controlar el acceso público sin exponer datos internos ni permitir consultas por correlativo.

## Contexto

HU-05a deja creados `Order`, `OrderTokenAudit`, el correlativo y las utilidades de generación/hash del token. HU-05b completa el ciclo de vida del token y la primera consulta pública.

La seguridad del seguimiento público es no negociable:

- El correlativo es solo un identificador visible.
- La credencial es el token aleatorio.
- En la base de datos se guarda solo el hash SHA-256.
- Un token revocado, inexistente o malformado produce la misma respuesta.
- El portal muestra solo información expresamente autorizada.

## Verificación de Better Auth

Revisado sin ejecutar nada, sobre `better-auth@1.7.29` instalado y el código del proyecto:

- `src/lib/auth.ts` registra el plugin `admin`, con `ac`, `roles: staffRoles` y `defaultRole`, y un hook `session.create.before` que rechaza usuarios con ban activo. No configura `adminUserIds`.
- `prisma/schema.prisma` incluye `banned`, `banReason` y `banExpires` en `User`.
- `node_modules/better-auth/dist/plugins/admin/routes.mjs` muestra que `banUser` actualiza el usuario y elimina todas sus sesiones; `adminUpdateUser` hace lo mismo al poner `banned: true`.
- `node_modules/better-auth/dist/plugins/admin/admin.mjs` rechaza la creación de sesión de un usuario baneado y desbane automáticamente si `banExpires` ya pasó.
- `node_modules/better-auth/dist/api/routes/session.mjs` carga la sesión y el usuario, pero no comprueba `banned` al leer una sesión existente.
- `src/lib/auth-session.ts` solo comprueba sesión y rol; no comprueba `banned`.
- `src/lib/auth-permissions.ts` define todos los roles con permisos vacíos y `src/lib/auth.ts` no configura `adminUserIds`; con la configuración actual, `auth.api.banUser` no queda habilitado para ningún rol del personal.
- No se encontró una función de aplicación para desactivar o banear usuarios en `src`.

Consecuencias documentadas:

- Desactivar un usuario directamente en la base de datos no invalida automáticamente sus sesiones existentes. No se debe asumir que `banned` por sí solo corta el acceso.
- `requireStaffRole` debe comprobar explícitamente el ban activo (`banned === true` y `banExpires` nulo o futuro) además de la sesión y el rol.
- Queda pendiente definir e implementar la función administrativa de desactivación/baneo, decidir si usará `auth.api.banUser` o una vía equivalente, y comprobar que invalide las sesiones. No se implementa en HU-05b.

Caché de sesión en cookie:

- `src/lib/auth.ts` no configura `session.cookieCache`.
- Better Auth solo aplica por defecto la caché de cookie cuando no hay base de datos ni almacenamiento secundario (`node_modules/better-auth/dist/context/create-context.mjs` y `store-capabilities.mjs`). Este proyecto usa `prismaAdapter`, por lo que es stateful y no recibe ese valor por defecto.
- Por tanto, con la configuración actual la sesión se lee contra la base de datos y **no existe una ventana de desactualización por caché de cookie**.
- Si en el futuro se habilita `session.cookieCache`, la ventana por defecto es de 300 segundos (`cookieCache.maxAge`). Para operaciones sensibles existe `getSession({ query: { disableCookieCache: true } })`, que fuerza la lectura desde la base de datos (`node_modules/better-auth/dist/types/api.d.mts` y `dist/cookies/session-store.mjs`). No se habilita en HU-05b.

## Decisiones aprobadas

1. La revocación es idempotente: si el token ya está revocado, la operación vuelve a responder éxito sin crear un nuevo evento de auditoría.
2. La revocación actúa siempre sobre el token vigente de la orden, independientemente de la versión que tuviera cuando se inició la solicitud. No recibe ni condiciona por `expectedVersion` y no incrementa `trackingTokenVersion`.
3. La regeneración recibe `expectedVersion` (la versión del token que el usuario vio) y la comprueba dentro de la transacción con bloqueo de fila. Si no coincide, responde con un conflicto controlado sin devolver token.
4. Se puede regenerar un token aunque el anterior esté revocado. El token anterior queda invalidado.
5. El token no expira. El comportamiento después de `ENTREGADO` queda como pregunta abierta.
6. Una garantía derivada a Servicio Técnico conserva el mismo número de orden y el mismo QR; solo cambia su clasificación. `DERIVADO_A_SERVICIO` pertenece a una fase posterior.
7. `requireStaffRole` permite únicamente los roles `administracion` y `recepcion`, verifica la sesión en el servidor y se usa antes de revocar o regenerar la orden; la historia del formulario lo usará antes de crear.
8. La auditoría de revocación y regeneración registra acción, actor, versión vigente del token y fecha. La tabla `OrderTokenAudit` y el evento `GENERATED` vienen de HU-05a.
9. Revocación y regeneración se serializan por orden mediante bloqueo de fila o una estrategia atómica equivalente dentro de una transacción. Cada operación lee y modifica el estado vigente de la orden en esa misma transacción.
10. La auditoría de cada operación se registra dentro de la misma transacción que modifica el token.
11. Si primero se regenera y después se revoca, la revocación afecta al token recién generado. Si primero se revoca y después se regenera, la regeneración puede emitir un token nuevo y dejarlo activo. El resultado final debe ser coherente con el orden efectivo de las operaciones.
12. Nunca deben quedar dos tokens válidos simultáneamente. Si una operación no puede completarse por un conflicto, debe responder con un error controlado, sin devolver tokens ni revelar información sensible.
13. La consulta pública recibe únicamente el token. Nunca recibe ni usa el correlativo.
14. El DTO público no incluye número de serie por ahora.
15. La respuesta pública es idéntica para token inexistente, revocado o inválido: no revela cuál fue el caso.
16. Las pruebas de integración reutilizan la base `cym_test` y el guard estricto de HU-05a: `DATABASE_URL_TEST` obligatorio, sin fallback, nombre terminado en `_test` y trío host/puerto/base distinto al de desarrollo.
17. Los logs de acceso del hosting pueden registrar `/s/<token>`. Es un riesgo aceptado y se mitiga con la revocación/regeneración del token.
18. La consulta pública no registra el token en logs.
19. `expectedVersion` debe ser un entero mayor o igual a 1; si falta o es inválido, se responde con un error controlado antes de abrir la transacción.
20. Si la orden no existe, revocar y regenerar devuelven un error genérico que no distingue causas y no generan auditoría.
21. El token público se valida antes de calcular su hash: debe tener 43 caracteres del alfabeto base64url y decodificar a 32 bytes. Un token malformado produce el mismo resultado que uno inexistente o revocado.
22. La consulta pública usa un `select` explícito de Prisma con la lista blanca de campos; no recupera la fila completa para luego eliminar campos sensibles.
23. Un usuario con ban activo no puede ejecutar operaciones protegidas. `requireStaffRole` lo rechaza expresamente.
24. El actor de auditoría se obtiene exclusivamente de la sesión autenticada del servidor; nunca del cliente. La historia del formulario usará `session.user.id` como `createdById`.
25. Los eventos de auditoría se ordenan por `sequence` autoincremental, no por `createdAt`. La columna `OrderTokenAudit.sequence` se define en HU-05a. El orden es fiable para una misma orden porque todos los inserts de auditoría de esa orden ocurren bajo el bloqueo de fila de la orden.
26. La configuración actual no usa caché de sesión en cookie. Si se habilita, las operaciones sensibles deben forzar la lectura desde la base de datos con `disableCookieCache: true` o verificar rol/ban directamente en la base de datos.
27. El DTO público expone la fecha de ingreso como `receivedAt`, mapeada desde `Order.createdAt`; no existe `receivedAt` en el modelo.
28. La consulta pública devuelve el estado actual de la orden; el Stepper se implementa en la fase 2, no en esta historia.
29. El DTO incluye `equipmentBrand` y `equipmentModel` como campos opcionales (`string | null`); no se inventan valores. El número de serie se omite por ahora.

### Supuestos pendientes de CYM

No están confirmados; se implementan provisionalmente hasta validación con CYM:

- `purchaseDocument` es texto libre, máximo 100 caracteres.
- Los accesorios son opcionales y el arreglo puede quedar vacío.
- La condición física es obligatoria, con al menos un valor; `GOOD` es excluyente.
- WhatsApp se guarda en E.164; `+51` solo para 9 dígitos que empiezan por `9`.
- DNI/RUC se validan por 8 u 11 dígitos numéricos, sin dígito verificador.
- Revocar y regenerar se permiten en cualquier estado de la orden; no se condicionan por estado en esta fase. El comportamiento automático al pasar a `ENTREGADO` sigue abierto.
- Marca y modelo son opcionales. La obligatoriedad del número de serie en garantías queda como pregunta abierta en HU-05a, no como requisito.
- La fecha de ingreso es automática (`createdAt`) y el DTO la expone como `receivedAt`.

## Criterios de aceptación

### Revocación

- [x] `revokeTrackingToken` exige `requireStaffRole("administracion", "recepcion")`.
- [x] La revocación se permite en cualquier estado de la orden y no se condiciona por estado.
- [x] Si la orden no existe, devuelve un error genérico que no distingue causas y no crea auditoría.
- [x] No recibe ni condiciona por `expectedVersion`; actúa sobre el token vigente de la orden.
- [x] Ejecuta la operación dentro de una transacción con bloqueo de fila por orden o una estrategia atómica equivalente.
- [x] Actualiza la orden solo si `trackingTokenRevokedAt IS NULL`.
- [x] Marca `trackingTokenRevokedAt` y hace que el token deje de resolver.
- [x] Es idempotente: repetir la revocación no falla y no crea un nuevo evento de auditoría.
- [x] Registra `REVOKED` únicamente si la actualización afectó una fila, dentro de la misma transacción, con actor, versión vigente y fecha.
- [x] El actor de `REVOKED` se obtiene de la sesión autenticada, no del cliente.
- [x] No incrementa `trackingTokenVersion`.
- [x] No expone ni devuelve el token ni el hash.

### Regeneración

- [x] `regenerateTrackingToken` exige `requireStaffRole("administracion", "recepcion")`.
- [x] La regeneración se permite en cualquier estado de la orden y no se condiciona por estado.
- [x] Recibe `expectedVersion`, la versión del token que el usuario vio.
- [x] `expectedVersion` debe ser un entero mayor o igual a 1; si falta o es inválido, responde con un error controlado antes de abrir la transacción.
- [x] Si la orden no existe, devuelve un error genérico que no distingue causas y no crea auditoría.
- [x] Ejecuta la operación dentro de una transacción con bloqueo de fila por orden o una estrategia atómica equivalente.
- [x] Lee el estado vigente de la orden dentro de la transacción y compara `trackingTokenVersion` con `expectedVersion`.
- [x] Si la versión no coincide, responde con un conflicto controlado sin devolver token ni información sensible.
- [x] Genera un token nuevo de 256 bits y guarda únicamente su hash SHA-256.
- [x] Invalida inmediatamente el token anterior.
- [x] Permite regenerar un token revocado.
- [x] Devuelve el token en claro una única vez.
- [x] Incrementa `trackingTokenVersion`, limpia `trackingTokenRevokedAt` y registra `REGENERATED` con actor, versión y fecha dentro de la misma transacción.
- [x] El actor de `REGENERATED` se obtiene de la sesión autenticada, no del cliente.
- [x] Dos regeneraciones simultáneas con el mismo `expectedVersion` producen exactamente un éxito y un conflicto controlado; solo la ganadora devuelve token.
- [x] Una operación que pierde el conflicto no invalida ni sobrescribe el token ganador.

### Autorización

- [x] `requireStaffRole` usa la firma canónica `requireStaffRole(...allowedRoles: StaffRole[]): Promise<CurrentSession>`; HU-05b implementa el helper y deja lista la firma. La conexión con la creación ocurre en la historia del formulario.
- [x] `requireStaffRole` verifica sesión, rol y ban activo en el servidor, no solo en el cliente.
- [x] Rechaza una sesión ausente, un rol no permitido o un usuario con ban activo antes de consultar o modificar la orden.
- [x] `administracion` y `recepcion` pueden revocar y regenerar; la creación usará los mismos roles en la historia del formulario.
- [x] `createdById`/`actorId` nunca proviene de un campo enviado por el cliente; la historia del formulario lo obtiene de `session.user.id`.
- [x] El actor de auditoría se obtiene de la misma sesión autenticada.
- [x] HU-05b deja listo `requireStaffRole` y lo conecta solo a revocación/regeneración; la conexión con la creación transaccional ocurre en la historia del formulario.
- [x] La historia no expone todavía la interfaz ni Server Actions públicas; deja los servicios listos para la historia del formulario.

### Consulta pública

- [x] La consulta recibe solo el token y valida su formato antes de calcular el hash SHA-256: 43 caracteres base64url que decodifican a 32 bytes.
- [x] Un token malformado produce el mismo resultado público que uno inexistente o revocado.
- [x] La consulta usa un `select` explícito de Prisma con la lista blanca; no recupera la fila completa para luego eliminar campos sensibles.
- [x] El correlativo no es aceptado como credencial.
- [x] Token inexistente, revocado o malformado devuelve la misma respuesta nula.
- [x] El DTO público incluye únicamente: correlativo, tipo, estado, fecha de ingreso (`receivedAt` mapeada desde `createdAt`), equipo o parte, marca, modelo y falla reportada.
- [x] `equipmentBrand` y `equipmentModel` son opcionales y se devuelven como `string | null`; no se inventan valores.
- [x] El DTO público no incluye número de serie por ahora.
- [x] El DTO público no incluye DNI/RUC, nombre del cliente, correo, WhatsApp, observaciones, IDs internos, hash, versión ni auditoría.
- [x] El `select` de Prisma incluye `createdAt` para construir `receivedAt`; no se recupera `receivedAt` porque no existe en el modelo.
- [x] La consulta no registra el token en logs.

### Pruebas

- [x] Revocación invalida el token y es idempotente.
- [x] Regeneración invalida el token anterior y permite regenerar uno revocado.
- [x] `expectedVersion` ausente, cero, negativo, decimal o no numérico produce error controlado antes de abrir la transacción.
- [x] Revocar o regenerar una orden inexistente devuelve el mismo error genérico y no crea auditoría.
- [x] Un usuario con ban activo es rechazado aunque conserve una sesión válida.
- [x] El hash no permite reconstruir el token.
- [x] Un rol no autorizado no puede revocar ni regenerar; la creación se probará en la historia del formulario.
- [x] Dos regeneraciones simultáneas con el mismo `expectedVersion` producen exactamente una ganadora y un conflicto controlado.
- [x] El cruce concurrente de revocación/regeneración acepta los dos resultados válidos: token nuevo activo u orden revocada; la auditoría coincide con el resultado.
- [x] La consulta pública no acepta correlativo.
- [x] Token malformado, revocado e inexistente producen la misma respuesta.
- [x] La consulta pública usa `select` explícito y no recupera la fila completa.
- [x] El DTO público no expone campos internos ni número de serie.
- [x] El DTO público mapea `createdAt` a `receivedAt` y devuelve marca/modelo opcionales.
- [x] Revocar y regenerar funcionan en cualquier estado de la orden.
- [x] La auditoría se ordena por `sequence`, no por `createdAt`; el orden es fiable bajo el bloqueo de fila de la orden.
- [x] La base de pruebas reutiliza el guard estricto de HU-05a, incluido `DATABASE_URL_TEST` y la terminación `_test`.
- [x] `npm run test`, `npm run lint` y `npm run build` pasan.

## Servicios y helpers

### `requireStaffRole`

Firma canónica para HU-05a y HU-05b:

```ts
async function requireStaffRole(
  ...allowedRoles: StaffRole[]
): Promise<CurrentSession>
```

- Verifica la sesión con Better Auth en el servidor.
- Comprueba que el rol del usuario esté entre los permitidos.
- Consulta el usuario actual en la base de datos por `session.user.id` para verificar `role`, `banned` y `banExpires`.
- Rechaza un ban activo: `banned === true` y `banExpires` nulo o futuro.
- Un ban vencido no bloquea, en línea con el comportamiento observado del plugin admin de Better Auth.
- Lanza un error controlado de autorización; no redirige. Las páginas pueden seguir usando `requireStaffSession` para redirecciones.
- Devuelve la sesión autenticada; la historia del formulario usará `session.user.id` como `actorId`/`createdById`, y el actor de auditoría sale de la misma sesión.
- No acepta `userId`, `createdById` ni rol desde el cliente.
- Se usa en revocación y regeneración; la creación lo usará desde la historia del formulario.
- No reemplaza la validación de permisos dentro de las Server Actions; ambos niveles deben ser coherentes.

### `revokeTrackingToken`

- Entrada: identificador interno de la orden. No recibe `expectedVersion`.
- Verifica autorización y obtiene el actor de la sesión.
- Se permite en cualquier estado de la orden.
- Si la orden no existe, devuelve un error genérico que no distingue causas y no crea auditoría.
- Abre una transacción y bloquea la fila de la orden para serializar la operación con otras revocaciones o regeneraciones.
- Lee el estado vigente de la orden dentro de la transacción.
- Actualiza solo si `trackingTokenRevokedAt IS NULL`.
- Si la actualización afectó una fila, registra `REVOKED` en la misma transacción con actor, versión vigente y fecha.
- Si no afectó una fila porque el token ya estaba revocado, responde de forma idempotente sin auditar de nuevo.
- No incrementa `trackingTokenVersion`.
- Corta el acceso al token actualmente vigente.
- No devuelve token ni hash.

### `regenerateTrackingToken`

- Entrada: identificador interno de la orden y `expectedVersion`.
- Verifica autorización y obtiene el actor de la sesión.
- Se permite en cualquier estado de la orden.
- Valida que `expectedVersion` sea un entero mayor o igual a 1 antes de abrir la transacción.
- Si la orden no existe, devuelve un error genérico que no distingue causas y no crea auditoría.
- Abre una transacción y bloquea la fila de la orden para serializar la operación con otras revocaciones o regeneraciones.
- Lee el estado vigente de la orden dentro de la transacción.
- Compara `trackingTokenVersion` con `expectedVersion`.
- Si no coincide, responde con un conflicto controlado sin devolver token ni información sensible.
- Genera token y hash nuevos.
- Actualiza la orden de forma atómica, invalida el token anterior, incrementa `trackingTokenVersion` y limpia `trackingTokenRevokedAt`.
- Registra `REGENERATED` con actor, versión y fecha en la misma transacción.
- Devuelve el token en claro una única vez.
- Si pierde una carrera de concurrencia, no invalida ni sobrescribe el token ganador.

### `getPublicOrderByToken`

- Entrada: token en claro.
- Valida el formato antes de calcular el hash: exactamente 43 caracteres del alfabeto base64url y decodificación a 32 bytes.
- Si el token es malformado, devuelve el mismo `null` que para un token inexistente o revocado.
- Calcula el hash SHA-256.
- Busca con Prisma usando `where` por hash y `trackingTokenRevokedAt: null`, y un `select` explícito con la lista blanca de campos públicos, incluido `createdAt` para construir `receivedAt`.
- No recupera la fila completa ni campos sensibles para luego descartarlos.
- Devuelve el DTO público o `null`; `equipmentBrand` y `equipmentModel` salen como `string | null`.
- No registra el token.
- No acepta correlativo.

## DTO público

La consulta usa un `select` explícito de Prisma con exactamente los campos permitidos. No se recupera la fila completa ni se eliminan campos sensibles después.

Campos permitidos:

- `correlativo`
- `type`
- `status`
- `receivedAt`
- `equipmentName`
- `equipmentBrand`
- `equipmentModel`
- `reportedIssue`

`receivedAt` no es una columna: se construye en el DTO a partir de `Order.createdAt`, que sí forma parte del `select` interno. No se expone `createdAt` con su nombre interno. `equipmentBrand` y `equipmentModel` se devuelven como `string | null`.

Campos prohibidos:

- `equipmentSerial` (por ahora)
- `clientName`
- `clientDocument`
- `clientWhatsapp`
- `clientEmail`
- `observations`
- `purchaseDocument`
- `createdById`
- `trackingTokenHash`
- `trackingTokenVersion`
- `tokenAudit`
- IDs internos
- Cualquier dato del personal

## Concurrencia y auditoría

- `trackingTokenVersion` identifica la versión del token activo.
- La regeneración recibe `expectedVersion` y la comprueba dentro de la transacción con bloqueo de fila. Si no coincide, responde con un conflicto controlado sin devolver token.
- La revocación no recibe `expectedVersion` y no incrementa `trackingTokenVersion`.
- Revocación y regeneración se serializan por orden mediante `SELECT ... FOR UPDATE` o una estrategia atómica equivalente dentro de una transacción.
- Cada operación lee y modifica el estado vigente de la orden dentro de esa misma transacción.
- La auditoría se inserta en la misma transacción que modifica el token.
- Si primero se regenera y después se revoca, la revocación debe afectar al token recién generado.
- Si primero se revoca y después se regenera, la regeneración puede emitir un token nuevo y dejarlo activo.
- El resultado final debe ser coherente con el orden efectivo de las operaciones. En el cruce concurrente se aceptan dos resultados válidos: token nuevo activo u orden revocada.
- Nunca deben quedar dos tokens válidos simultáneamente.
- Si una operación no puede completarse por un conflicto, debe responder con un error controlado, sin devolver tokens ni revelar información sensible.
- Los eventos de auditoría se ordenan por `sequence` autoincremental, nunca por `createdAt`.
- `OrderTokenAudit.sequence` se define en HU-05a y HU-05b la usa para ordenar y comprobar la secuencia de eventos.
- El orden por `sequence` es fiable para una misma orden porque los inserts de auditoría ocurren bajo el bloqueo de fila de esa orden.
- La auditoría de generación se crea en HU-05a.
- HU-05b agrega `REVOKED` y `REGENERATED`.
- La auditoría no guarda token en claro ni hash.
- El actor de auditoría es obligatorio y conserva trazabilidad aunque el usuario se desactive.

## Pruebas con Vitest

La configuración de Vitest y la base `cym_test` se crean en HU-05a. HU-05b reutiliza esa infraestructura, incluido el guard estricto, `DATABASE_URL_TEST` cargado desde `.env.test` ignorado y la limpieza con `TRUNCATE` solo de `orders` y `order_token_audit`.

Pruebas unitarias:

- `requireStaffRole` acepta `administracion` y `recepcion`, y rechaza el resto.
- `requireStaffRole` rechaza un usuario con ban activo aunque su sesión siga existiendo.
- Revocación idempotente no genera un segundo evento.
- Revocación no recibe `expectedVersion` y no incrementa `trackingTokenVersion`.
- Regeneración con `expectedVersion` incorrecta responde conflicto sin devolver token.
- `expectedVersion` ausente, cero, negativo, decimal o no numérico produce error controlado antes de abrir la transacción.
- Revocar o regenerar una orden inexistente produce el mismo error genérico y no crea auditoría.
- Regeneración de token revocado produce un token nuevo y válido.
- La validación del token público rechaza longitudes distintas de 43, caracteres fuera de base64url y decodificaciones distintas de 32 bytes antes de calcular el hash.
- El DTO público no contiene campos prohibidos.
- El hash no permite reconstruir el token.

Pruebas de integración:

- Revocar y consultar con el token anterior devuelve `null`.
- Regenerar invalida el token anterior y valida el nuevo.
- Dos regeneraciones simultáneas reales contra PostgreSQL con el mismo `expectedVersion`: exactamente una tiene éxito y la otra recibe conflicto controlado; solo una devuelve token.
- Regenerar y luego revocar: la revocación afecta al token recién generado y la auditoría refleja `REGENERATED` seguido de `REVOKED`.
- Revocar y luego regenerar: el token nuevo queda activo y la auditoría refleja `REVOKED` seguido de `REGENERATED`.
- Cruce concurrente de revocación y regeneración: se acepta token nuevo activo u orden revocada; el estado final y la auditoría por `sequence` coinciden con el resultado efectivo.
- La consulta pública no acepta correlativo.
- Token malformado, revocado e inexistente devuelven la misma respuesta.
- La consulta pública usa un `select` explícito y no recupera la fila completa.
- La auditoría se ordena por `sequence`, no por `createdAt`, y el orden es fiable bajo el bloqueo de fila.
- Revocar y regenerar funcionan con `INGRESADO` e `INGRESADO_GARANTIA`, sin condicionar por estado.
- El DTO público mapea `createdAt` a `receivedAt` y devuelve marca/modelo como `string | null`.
- El guard de base de pruebas reutiliza el de HU-05a: `DATABASE_URL_TEST` obligatorio, sin fallback, base `_test` y trío distinto al de desarrollo.

## Tareas

- [x] Las preguntas abiertas no bloquean la implementación; se resuelven con CYM en paralelo. La función de desactivación de usuarios queda en la historia futura “Gestión del personal”.
- [x] Implementar `requireStaffRole` con verificación de sesión, rol y ban activo, y con la firma canónica acordada.
- [x] Dejar listo `requireStaffRole` para revocación/regeneración y para que la historia del formulario lo conecte a la creación; no conectar la creación en HU-05b.
- [x] Implementar `revokeTrackingToken` con error genérico para orden inexistente, transacción, bloqueo de fila, actualización condicional, idempotencia, cualquier estado y auditoría.
- [x] Implementar `regenerateTrackingToken` con validación previa de `expectedVersion`, error genérico para orden inexistente, transacción, bloqueo de fila, conflicto controlado, cualquier estado y auditoría.
- [x] Implementar `getPublicOrderByToken` con validación de formato del token, `select` explícito que incluya `createdAt`, y DTO público que mapee `createdAt` a `receivedAt`.
- [x] Agregar pruebas unitarias e integración de esta historia, incluyendo concurrencia real contra PostgreSQL, auditoría por `sequence` y comprobación de la auditoría resultante.
- [x] Verificar que el token nunca se registre en logs.
- [x] Ejecutar `npm run test`, `npm run lint` y `npm run build`.
- [x] Actualizar `docs/progress.md` y marcar la historia como completada solo con autorización humana.

## Fuera de alcance

- Interfaz de revocación y regeneración.
- Función administrativa y UI para desactivar o banear usuarios.
- Formulario de nueva orden.
- Comprobante imprimible con QR.
- Portal público con Stepper.
- Notificaciones por WhatsApp.
- Reasignación de técnico.
- Transiciones de estados de las fases 3 y 4.
- `DERIVADO_A_SERVICIO` como estado implementado.
- Expiración automática del token.
- Rate limiting del portal público.
- Múltiples equipos por orden.

## Decisiones y supuestos

- La revocación es intencional y no se audita dos veces si se repite.
- La revocación actúa sobre el token vigente, no recibe `expectedVersion` y no incrementa `trackingTokenVersion`.
- La regeneración recibe `expectedVersion` y falla con un conflicto controlado si no coincide con la versión vigente.
- `expectedVersion` debe ser un entero mayor o igual a 1; si falta o es inválido, se rechaza antes de abrir la transacción.
- Revocar o regenerar una orden inexistente devuelve un error genérico que no distingue causas.
- Revocar y regenerar se permiten en cualquier estado de la orden; no se condicionan por estado en esta fase.
- Revocación y regeneración se serializan por orden dentro de una transacción y registran su auditoría en esa misma transacción.
- Regenerar un token revocado es válido; el nuevo token vuelve a habilitar la consulta.
- El token público se valida como base64url de 43 caracteres y 32 bytes antes de calcular el hash.
- La consulta pública usa un `select` explícito y no recupera la fila completa.
- Un usuario con ban activo no puede ejecutar operaciones protegidas, aunque conserve una sesión.
- El actor de auditoría sale de la sesión autenticada del servidor, nunca del cliente; la historia del formulario usará `session.user.id` como `createdById`.
- La auditoría se ordena por `sequence` autoincremental, no por `createdAt`; el orden es fiable bajo el bloqueo de fila.
- El token no expira en esta fase.
- La misma orden y el mismo QR se conservan si una garantía se deriva a Servicio Técnico.
- El DTO público omite el número de serie por ahora.
- El DTO público mapea `createdAt` a `receivedAt`; marca y modelo se devuelven como `string | null`.
- La consulta pública no usa el correlativo.
- El riesgo de logs de acceso del hosting se acepta y se mitiga con revocación/regeneración.
- La autorización se verifica en el servidor; el cliente no es una fuente de confianza.
- HU-05b deja listo `requireStaffRole`; la conexión con la creación de la orden ocurre en la historia del formulario.
- Las pruebas reutilizan el guard estricto de HU-05a, `DATABASE_URL_TEST` desde `.env.test` ignorado y limpieza con `TRUNCATE` solo de `orders` y `order_token_audit`.

## Preguntas abiertas

1. ¿Qué debe ocurrir con el token cuando la orden pasa a `ENTREGADO`? ¿Se revoca automáticamente, se mantiene activo o se define otro comportamiento?
2. ¿Se requiere rate limiting o alguna protección adicional para `/s/<token>` en esta fase?

La obligatoriedad del número de serie en garantías se mantiene como pregunta abierta en HU-05a, no en esta historia.

## Verificación requerida

- Pruebas de revocación, regeneración, autorización, concurrencia y consulta pública.
- Pruebas de concurrencia reales contra PostgreSQL, incluyendo dos regeneraciones simultáneas y el cruce revocación/regeneración con sus dos resultados válidos.
- Comprobación de la auditoría resultante por `sequence` y de que nunca queden dos tokens válidos.
- Pruebas de `expectedVersion` inválido, orden inexistente con error genérico y usuario con ban activo.
- Pruebas de formato del token público, `select` explícito, mapeo de `createdAt` a `receivedAt`, marca/modelo opcionales y ausencia de campos sensibles.
- Pruebas de revocación y regeneración en cualquier estado de la orden.
- Confirmación de que HU-05b no conecta `requireStaffRole` a la creación; la acción del formulario hará esa conexión en una historia posterior.
- Confirmación de que el guard de pruebas reutiliza `DATABASE_URL_TEST` desde `.env.test` ignorado y aborta con base sin `_test` o trío idéntico a desarrollo.
- Confirmación de que `src/lib/auth.ts` no habilita `session.cookieCache`; si se habilita en el futuro, verificar que las operaciones sensibles usen `disableCookieCache: true` o consulten rol/ban en la base de datos.
- Confirmación de que el token no aparece en logs.
- `npm run test`, `npm run lint` y `npm run build` sin errores.
- Revisión manual de que el DTO público no expone campos internos.
- Autorización humana para marcar la historia como completada.
