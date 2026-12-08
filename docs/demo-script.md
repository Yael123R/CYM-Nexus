# Guion de demostración — MVP-5

Demostración del seguimiento público y del flujo de estados para CYM Computadoras e Ingeniería SAC.

La base `cym_dev` no se toca. Todos los datos de demostración viven en `cym_demo`.

## 1. Preparación

Variables necesarias en `.env` (no las pegues en documentos ni en la conversación):

- `DEMO_SEED_ENABLED=true`
- `DEMO_SEED_DATABASE_URL` apuntando a `cym_demo`
- `DEMO_SUPERADMIN_EMAIL` / `DEMO_SUPERADMIN_PASSWORD`
- `DEMO_PERSONAL_EMAIL` / `DEMO_PERSONAL_PASSWORD`
- `APP_BASE_URL` con la IP LAN real del equipo, por ejemplo `http://192.168.1.58:3000`

Comandos en PowerShell:

```powershell
npm run db:demo:migrate
npm run db:seed:demo
npm run dev:demo
```

El seed es idempotente: si se ejecuta de nuevo verifica las órdenes existentes y no duplica usuarios ni órdenes. No imprime tokens ni enlaces privados.

## 2. Acceso al panel

- URL: `http://192.168.1.58:3000/admin/login` (o `http://localhost:3000/admin/login`).
- Usuario superadministrador: el valor de `DEMO_SUPERADMIN_EMAIL` / `DEMO_SUPERADMIN_PASSWORD`.
- Usuario de recepción: el valor de `DEMO_PERSONAL_EMAIL` / `DEMO_PERSONAL_PASSWORD`.

## 3. Órdenes de demostración

| Correlativo | Camino | Estado inicial |
| --- | --- | --- |
| 000001 | Servicio técnico | Ingresado |
| 000002 | Servicio técnico | En reparación |
| 000003 | Servicio técnico | Listo para entrega |
| 000004 | Servicio técnico | Entregado |
| 000005 | Garantía RMA | Evaluación de garantía |
| 000006 | Garantía RMA | Listo para entrega de garantía |
| 000007 | Garantía RMA | Entregado |

Los correlativos pueden variar si la base demo no estaba vacía; el seed imprime los creados o verificados.

## 4. Recorrido sugerido (10–12 minutos)

1. **Dashboard**: mostrar métricas de órdenes activas, garantías, entregadas y total del mes; luego la distribución por estado y las últimas órdenes.
2. **Listado**: buscar por correlativo o cliente, filtrar por camino y por estado. Verificar que las órdenes entregadas no aparecen como activas.
3. **Detalle 000003**: mostrar datos de la orden, historial y acciones de estado disponibles.
4. **Enlace de seguimiento**: pulsar “Copiar enlace”. Abrirlo en otra pestaña del mismo equipo y verificar el portal público.
5. **QR en celular**: abrir la orden en el equipo, usar el QR del comprobante y escanearlo con el celular en la misma red Wi-Fi.
   - Si el celular no carga, revisar que `APP_BASE_URL` tenga la IP LAN vigente y que el puerto 3000 esté permitido en el firewall.
6. **Portal público**: mostrar el stepper, el estado actual y el historial autorizado. Confirmar que no se muestra DNI, correo ni información interna.
7. **Avance de estado**: en el panel, avanzar 000001 a “En diagnóstico” y actualizar el portal; el cambio debe reflejarse.
8. **Cierre**: avanzar 000003 a “Entregado” y verificar el estado final y el bloqueo de nuevas transiciones inválidas.
9. **Garantía RMA**: abrir 000005, mostrar su flujo propio y avanzar un estado.
10. **Revocación**: abrir 000002, revocar el enlace y comprobar que el portal responde con el mismo mensaje genérico que un token inexistente. Regenerar el enlace, copiarlo y confirmar que el anterior ya no funciona.
11. **Cierre de sesión**: salir y verificar que el panel vuelve al login.

## 5. Puntos de seguridad para mencionar

- El correlativo no es credencial: no se puede consultar una orden solo con `000001`.
- El enlace usa un token aleatorio de 32 bytes; en la base solo se guarda su hash SHA-256.
- El token se puede revocar y regenerar; al regenerarlo, el anterior queda invalidado.
- Los tokens nunca se registran en logs.
- Un token inválido, revocado o inexistente devuelve la misma respuesta.

## 6. Contingencia

- **Sin celular o sin Wi-Fi**: mostrar el portal en una segunda pestaña usando el enlace copiado y explicar que el QR contiene ese mismo enlace.
- **IP distinta**: actualizar `APP_BASE_URL` con la IP vigente, reiniciar el servidor y regenerar/volver a copiar el enlace. Los QR impresos con la IP anterior no sirven fuera de esa red.
- **Base demo vacía o corrupta**: volver a ejecutar `npm run db:demo:migrate` y `npm run db:seed:demo`; no ejecutar el seed contra `cym_dev`.
- **Puerto ocupado**: detener el proceso de Next.js anterior o iniciar con otro puerto. La aplicación toma el puerto real del servidor para el enlace y el QR; no ejecutes dos instancias con bases distintas (`cym_dev` y `cym_demo`) compartiendo el mismo puerto o la misma URL pública.

## 7. Evidencia mínima a recoger

- Dashboard con métricas reales de `cym_demo`.
- Listado filtrado por estado.
- Detalle con enlace copiado y QR visible.
- Portal público en el celular.
- Cambio de estado reflejado en el portal.
- Enlace revocado mostrando el mensaje genérico.
- `npm run test`, `npm run test:integration`, `npx tsc --noEmit`, `npm run lint` y `npm run build` sin errores.
