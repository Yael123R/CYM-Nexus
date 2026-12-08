# Plan del proyecto — Sistema de Servicio Técnico y Garantías (CYM Computadoras)

Roadmap por fases para "CYM Computadoras e Ingeniería SAC" (taller en Trujillo, Perú).

Estados posibles de una historia: `pendiente`, `en curso`, `completada`.
Todas las historias inician en `pendiente`.

> **Nota:** las fases 3 (Servicio Técnico) y 4 (Garantías RMA) **no se modelarán hasta cerrar los puntos 1 a 5 con CYM** (ver *Preguntas abiertas con CYM*). No se deben inventar estados, reglas de negocio, importes ni permisos.

## Fase 0 — Fundación

| Código | Historia | Alcance | Estado |
| --- | --- | --- | --- |
| HU-01 | Base con TailAdmin | Preparar la plantilla TailAdmin Free (Base UI + cva) como base del proyecto. | completada |
| HU-02 | PostgreSQL y Prisma | Configurar persistencia con PostgreSQL y Prisma ORM. | completada |
| HU-03a | Login del personal con Better Auth | Panel administrativo con login por correo y contraseña, roles de personal, sesión/rol verificados en el servidor, logout y seed inicial. Incluye `/admin/login` y una página provisional `/admin`. No incluye la protección global de rutas. | completada |
| HU-03b | Protección global del panel administrativo | Verificar sesión y rol en el servidor para las rutas administrativas y cubrir el endpoint directo de Better Auth, que hoy no aplica la validación de rol de la Server Action. Redirigir o denegar el acceso sin sesión o con rol no permitido. | completada |
| HU-04 | Identidad visual CYM | Aplicar la identidad visual de CYM (rojo corporativo, azul marino, gris azulado) y tokens de estado. | completada |
| Por asignar | Gestión del personal | Crear usuarios del personal, asignar rol, desactivar y reactivar con invalidación de sesiones. Hoy no existe una función de aplicación para ello. | pendiente |
| Por asignar | Guard de pruebas para CI | Revisar el guard de `DATABASE_URL_TEST` cuando exista integración continua sin `DATABASE_URL` de desarrollo. | pendiente |

## Fase 1 — Recepción

| Código | Historia | Alcance | Estado |
| --- | --- | --- | --- |
| HU-05a | Modelo de orden, correlativo y token | Modelo `Order`, correlativo global, utilidades de token, creación transaccional y pruebas Vitest de esa parte. | completada |
| HU-05b | Ciclo de vida del token y consulta pública | Revocación, regeneración, `requireStaffRole`, auditoría de revocación/regeneración, concurrencia y consulta pública por token con DTO. | completada |
| MVP-1 | Nueva orden y comprobante QR (MVP) | Formulario de recepción, Server Action autorizada, resultado con enlace de seguimiento y comprobante imprimible con QR y ajuste A4. | completada |
| MVP-2 | Lista y detalle de órdenes (MVP) | Lista administrativa con búsqueda por número, nombre, DNI/RUC y serie, filtros por tipo/estado, paginación en servidor y detalle de solo lectura. | completada |
| MVP-1 | Nueva orden | Registro de recepción de equipos/componentes. La acción de creación debe llamar a `requireStaffRole('personal', 'superadmin')` antes de cualquier escritura y pasar `session.user.id` como `actorId` al servicio de creación de HU-05a (`createdById` nunca proviene del cliente). Incluir pruebas que demuestren que una sesión ausente o un rol no autorizado impide crear órdenes. Cubierta por MVP-1. | completada |
| MVP-2 | Lista de órdenes | Listado y consulta interna de órdenes. Cubierta por MVP-2. | completada |
| MVP-1 | Comprobante imprimible con QR | Comprobante de recepción con QR de seguimiento. Cubierta por MVP-1. | completada |

## Fase 2 — Portal cliente

| Código | Historia | Alcance | Estado |
| --- | --- | --- | --- |
| Por asignar | Consulta por token/QR | Acceso público al seguimiento mediante token o QR. | completada |
| MVP-3 | Portal público, stepper y ficha de recepción (MVP) | Seguimiento seguro por token con stepper, tarjeta de siguiente paso, contacto y comprobante reutilizable para órdenes existentes, con permisos y exclusión de eliminadas. | completada |
| Por asignar | Rate limiting de `/s/<token>` | Protección contra abuso en la consulta pública por token. | pendiente |
| Por asignar | Componente Stepper para Servicio Técnico | Línea de tiempo del avance de la orden. | completada |
| Por asignar | Tarjeta "¿Qué sigue?" | Indicación del siguiente paso para el cliente. | completada |

## Fase 3 — Servicio Técnico

> No modelar todavía: depende de cerrar los puntos 1 a 5 con CYM. La única excepción es el avance provisional MVP-4.

| Código | Historia | Estado |
| --- | --- | --- |
| Por asignar | Diagnóstico | pendiente |
| Por asignar | Cotización | pendiente |
| Por asignar | Reparación | pendiente |
| Por asignar | Liquidación | pendiente |
| Por asignar | Entrega | pendiente |
| Por asignar | Comportamiento del token tras `ENTREGADO` | pendiente |
| Por asignar | Reingreso | pendiente |

## Fase 4 — Garantías RMA

> No modelar todavía: depende de cerrar los puntos 1 a 5 con CYM. La única excepción es el avance provisional MVP-4.

| Código | Historia | Estado |
| --- | --- | --- |
| Por asignar | Validación | pendiente |
| Por asignar | Evaluación | pendiente |
| Por asignar | STA | pendiente |
| Por asignar | Resoluciones | pendiente |
| Por asignar | Nota de crédito | pendiente |

## Avance transversal — MVP-4 (provisional)

| Código | Historia | Alcance | Estado |
| --- | --- | --- | --- |
| MVP-4 | Avance provisional de estados | Server Action autorizada y transaccional para avanzar Servicio Técnico y Garantía RMA por las secuencias acordadas, con `statusUpdatedAt`, control de concurrencia y reflejo en el portal. | completada |

> Este avance es provisional y de demostración. No modela diagnóstico, cotización, importes, resoluciones ni el resto de reglas de las fases 3 y 4; esas preguntas siguen abiertas con CYM.

## Fase 5 — Caja y operación

| Código | Historia | Alcance | Estado |
| --- | --- | --- | --- |
| Por asignar | Caja | Liquidación en caja. | pendiente |
| Por asignar | WhatsApp | Notificaciones/comunicación por WhatsApp. | pendiente |
| Por asignar | Dashboard | Panel de indicadores operativos. | pendiente |
| Por asignar | Configuración | Configuración del sistema. | pendiente |
| MVP-5 | Demostración integral (MVP) | Dashboard operativo, navegación sin rutas de plantilla, enlace/QR con el host y puerto real de la instancia, seed idempotente en `cym_demo` y guion de demostración. | completada |

## Preguntas abiertas con CYM

1. Cómo se marca un reingreso (el formulario solo tiene Servicio o Garantía).
2. Faltan estados RMA entre `ENVIADO_A_STA` y `LISTO_ENTREGA_GARANTIA`.
3. Qué pasa después de `CERRADO_NOTA_CREDITO`.
4. Si una garantía derivada a Servicio conserva el número de orden y a qué estado entra.
5. Si el cliente aprueba la cotización en el portal o por WhatsApp, y si elige una opción de repuestos o aprueba en bloque.
6. "Sin solución" no tiene código de estado propio.
7. Qué pasa si en un servicio directo el hardware no está operativo.
8. Valores de tarifa mínima de diagnóstico, monto administrativo y almacenaje.
9. Si el comprobante fiscal se emite dentro del sistema o fuera.
10. Si el portal pedirá verificación adicional al token.
11. Matriz de permisos por rol.
12. Estados de almacenaje y abandono (30 y 90 días).
13. Cómo se registra la excepción de plazo consultada al STA.
14. ¿El número de serie es obligatorio en garantías?

**Las fases 3 y 4 no se modelarán hasta cerrar los puntos 1 a 5 con CYM.**
