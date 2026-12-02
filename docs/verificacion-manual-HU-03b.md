# Verificación manual — HU-03b

- **Estado:** pendiente de ejecución manual.
- **Alcance:** comprobar en navegador la separación portal/panel, las redirecciones, las cabeceras de seguridad, la sesión y los roles.
- **No incluye:** historias posteriores, modelo de órdenes, tokens reales, Stepper ni permisos finos.
- **Importante:** las pruebas HTTP, lint y build ya fueron ejecutadas. Esta guía no afirma que la comprobación visual en navegador se haya realizado.

## 1. URLs exactas

| Caso | URL |
| --- | --- |
| Portal público | `http://localhost:3000/` |
| Seguimiento con token ficticio | `http://localhost:3000/s/token-falso` |
| Panel sin ruta hija | `http://localhost:3000/admin` |
| Ruta administrativa hija | `http://localhost:3000/admin/calendar` |
| Login administrativo | `http://localhost:3000/admin/login` |
| Antiguo login de plantilla | `http://localhost:3000/signin` |
| Antiguo registro de plantilla | `http://localhost:3000/signup` |
| Antigua ruta pública de calendario | `http://localhost:3000/calendar` |
| API directa de login (opcional) | `POST http://localhost:3000/api/auth/sign-in/email` |

El proyecto usa `localePrefix: "never"`; no agregues `/es` ni `/en` a estas URLs.

## 2. Requisitos previos y preparación

1. Windows con PowerShell, Node.js `>= 20.9` y PostgreSQL en ejecución.
2. Archivo `.env` configurado con:
   - `DATABASE_URL`
   - `BETTER_AUTH_SECRET`
   - `BETTER_AUTH_URL=http://localhost:3000`
3. Dependencias instaladas:
   ```powershell
   npm install
   ```
4. Migraciones aplicadas:
   ```powershell
   npx prisma migrate deploy
   ```
5. Crear un usuario de prueba con rol de personal. Usa una clave desechable de al menos 8 caracteres y no reutilices credenciales reales:
   ```powershell
   $env:SEED_ADMIN_NAME = "Prueba HU-03b"
   $env:SEED_ADMIN_EMAIL = "prueba.hu03b@cym.local"
   $env:SEED_ADMIN_PASSWORD = "<CLAVE_DE_PRUEBA>"
   $env:SEED_ADMIN_ROLE = "recepcion"
   npm run db:seed
   ```
   Si el usuario ya existía con otra clave, elimínalo antes de sembrar:
   ```powershell
   @"
   DELETE FROM "user" WHERE email = 'prueba.hu03b@cym.local';
   "@ | npx prisma db execute --stdin
   ```
6. Iniciar la aplicación:
   ```powershell
   npm run dev
   ```
7. Abrir `http://localhost:3000` en una ventana de incógnito. Usa una ventana nueva o borra cookies entre escenarios para evitar sesiones residuales.
8. Para la prueba de rol no autorizado necesitarás cambiar el rol del usuario de prueba. Puedes usar Prisma Studio:
   ```powershell
   npx prisma studio
   ```
   Abre la tabla `user`, localiza `prueba.hu03b@cym.local` y cambia `role` a `cliente`. Guarda el cambio. No modifiques al administrador real.

## 3. Pasos detallados y resultados esperados

### P1. Portal público

1. Abre `http://localhost:3000/`.
2. Comprueba que se ve el encabezado CYM, la explicación del seguimiento, el bloque de WhatsApp, la dirección y la indicación de consultar el horario por WhatsApp.
3. Comprueba que no hay sidebar administrativo, ni menú de usuario, ni campo para escribir un correlativo.
4. Haz clic en el enlace de WhatsApp.

**Resultado esperado:** página del portal visible, sin elementos del panel; la dirección se muestra y el horario se indica por WhatsApp; el enlace abre `https://wa.me/51959378700` en una pestaña nueva.

### P2. Seguimiento con token ficticio

1. Abre `http://localhost:3000/s/token-falso`.
2. Revisa el texto y la URL.
3. Usa el enlace para volver al portal.

**Resultado esperado:** se muestra exactamente el mensaje genérico “No encontramos este seguimiento”; no se muestran datos de orden, ni el token, ni un mensaje distinto según el token. El enlace vuelve a `/`.

### P3. Panel sin sesión

1. En una ventana de incógnito sin sesión, abre `http://localhost:3000/admin`.
2. Repite con `http://localhost:3000/admin/calendar`.

**Resultado esperado:** ambas URLs redirigen a `http://localhost:3000/admin/login`. En DevTools, la petición de documento debe mostrar un `307` (o redirección equivalente) hacia `/admin/login`.

### P4. Rutas antiguas y páginas de plantilla

1. Abre `http://localhost:3000/calendar`.
2. Abre `http://localhost:3000/signin`.
3. Abre `http://localhost:3000/signup`.

**Resultado esperado:** `/calendar` devuelve `404`; `/signin` y `/signup` redirigen a `/admin/login`.

### P5. Login con sesión válida

1. Abre `http://localhost:3000/admin/login`.
2. Inicia sesión con `prueba.hu03b@cym.local` y la clave definida en la preparación.
3. Comprueba la URL final y la pantalla.
4. Refresca la página.
5. Abre una pestaña nueva en `http://localhost:3000/admin/calendar`.

**Resultado esperado:** el login redirige a `/admin`; se ve el dashboard administrativo con sidebar y header; la sesión persiste al refrescar; `/admin/calendar` responde `200` sin redirigir.

### P6. Login ya autenticado

1. Con la sesión válida abierta, visita `http://localhost:3000/admin/login`.

**Resultado esperado:** redirección a `http://localhost:3000/admin`.

### P7. Logout

1. Abre el menú de usuario en la esquina superior derecha.
2. Pulsa “Cerrar sesión”.
3. Intenta abrir `http://localhost:3000/admin` de nuevo.

**Resultado esperado:** el logout redirige a `/admin/login`; después del logout, `/admin` vuelve a redirigir a `/admin/login`.

### R1. Rol no autorizado con sesión existente

1. Inicia sesión con el usuario de prueba mientras tenga rol `recepcion`.
2. Sin cerrar sesión, cambia su rol a `cliente` con Prisma Studio.
3. Refresca `http://localhost:3000/admin`.

**Resultado esperado:** el guard del servidor redirige a `/admin/login`; la sesión no da acceso al panel.

### R2. Rol no autorizado desde el formulario

1. Borra las cookies o abre una ventana de incógnito nueva.
2. Abre `http://localhost:3000/admin/login`.
3. Intenta iniciar sesión con el usuario cuyo rol es `cliente`.

**Resultado esperado:** el formulario muestra un error genérico, “Correo o contraseña incorrectos”. No debe crear una sesión válida ni permitir el acceso a `/admin`.

### R3. Rol no autorizado por endpoint directo (opcional, recomendado)

1. Con el usuario en rol `cliente`, ejecuta en PowerShell:
   ```powershell
   $body = @{
     email = "prueba.hu03b@cym.local"
     password = "<CLAVE_DE_PRUEBA>"
     rememberMe = $true
   } | ConvertTo-Json -Compress

   try {
     $response = Invoke-WebRequest `
       -Uri "http://localhost:3000/api/auth/sign-in/email" `
       -Method Post `
       -ContentType "application/json" `
       -Body $body `
       -UseBasicParsing
     "HTTP $($response.StatusCode)"
   } catch {
     "HTTP $($_.Exception.Response.StatusCode.value__)"
   }
   ```
2. Revisa el código HTTP.

**Resultado esperado:** `HTTP 403`. Esto confirma el cierre de la limitación de HU-03a: el endpoint directo ya no crea sesiones para roles no permitidos.

### R4. Restaurar el usuario de prueba

1. Devuelve el rol a `recepcion` con Prisma Studio o con:
   ```powershell
   @"
   UPDATE "user" SET role = 'recepcion' WHERE email = 'prueba.hu03b@cym.local';
   "@ | npx prisma db execute --stdin
   ```
2. Inicia sesión de nuevo para confirmar que el rol válido sigue funcionando.

**Resultado esperado:** el login vuelve a redirigir a `/admin`.

### L1. Cabeceras de seguridad en DevTools

1. Abre DevTools con `F12`.
2. Ve a **Network** y activa **Disable cache**.
3. Recarga `http://localhost:3000/`.
4. Selecciona la petición de tipo **document** de `localhost`.
5. Abre **Headers > Response Headers**.
6. Repite los pasos para `http://localhost:3000/s/token-falso`.

Debes encontrar estas cabeceras en ambas páginas:

```text
referrer-policy: no-referrer
cache-control: no-store
x-robots-tag: noindex, nofollow
```

Si no aparecen, confirma que estás viendo la petición del documento y no una petición de imagen, fuente o script. También puedes comprobarlo desde PowerShell:

```powershell
curl.exe -s -D - -o NUL http://localhost:3000/ |
  Select-String "Referrer-Policy|Cache-Control|X-Robots-Tag"

curl.exe -s -D - -o NUL http://localhost:3000/s/token-falso |
  Select-String "Referrer-Policy|Cache-Control|X-Robots-Tag"
```

**Resultado esperado:** las tres cabeceras aparecen en `/` y en `/s/token-falso` con esos valores exactos.

## 4. Matriz de sesión y rol

| Escenario | Cómo entrar | `/admin` | `/admin/login` |
| --- | --- | --- | --- |
| Sin sesión | Incógnito sin login | Redirige a `/admin/login` | Muestra el formulario |
| Sesión válida | Login con rol `recepcion` | Dashboard `200` | Redirige a `/admin` |
| Sesión con rol inválido | Cambiar rol a `cliente` después de iniciar sesión | Redirige a `/admin/login` | Muestra el formulario |
| Login con rol inválido | Formulario con usuario `cliente` | No se crea sesión | Error genérico |
| Endpoint directo con rol inválido | POST a `/api/auth/sign-in/email` | No aplica | Responde `403` |

Roles válidos: `administracion`, `recepcion`, `tecnico`, `caja`, `logistica`.

## 5. Cobertura: HTTP automatizado frente a manual

### Ya cubierto por pruebas HTTP/CLI ejecutadas

- `/` responde `200` y contiene el portal.
- `/s/token-falso` responde `200` y contiene “No encontramos este seguimiento”.
- Cabeceras de `/` y `/s/[token]` verificadas con `curl`.
- `/admin` y `/admin/calendar` sin sesión redirigen con `307` a `/admin/login`.
- `/calendar` responde `404`.
- `/signin` y `/signup` redirigen con `307` a `/admin/login`.
- `/admin/login` sin sesión responde `200`.
- Login válido responde `200`; `/admin` y `/admin/calendar` con sesión responden `200`.
- `/admin/login` con sesión válida redirige con `307` a `/admin`.
- Logout responde `200`; después, `/admin` redirige con `307` a `/admin/login`.
- Login directo con rol inválido responde `403`; `/admin` con esa sesión redirige a `/admin/login`.
- `npm run lint`: 0 errores y 2 warnings preexistentes.
- `npm run build`: correcto.

### Requiere comprobación manual en navegador

- Aspecto visual del portal: layout, logo, textos, dirección, WhatsApp y ausencia de sidebar.
- Aspecto visual del dashboard, sidebar y menú de usuario.
- Persistencia real de la cookie de sesión al refrescar y abrir otra pestaña.
- Redirecciones percibidas por el navegador y mensajes de error visibles.
- Logout desde el menú de usuario.
- Cabeceras en la pestaña Network de DevTools.
- Comportamiento del formulario con un rol inválido.
- Enlace de WhatsApp y apertura en pestaña nueva.

## 6. Limpieza

Al terminar, elimina el usuario de prueba:

```powershell
@"
DELETE FROM "user" WHERE email = 'prueba.hu03b@cym.local';
"@ | npx prisma db execute --stdin
```

Luego cierra la sesión de Prisma Studio y detén `npm run dev` con `Ctrl+C`. No guardes la clave de prueba en la documentación ni en Git.
