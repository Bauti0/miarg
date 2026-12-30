# Mi Argentina · Next.js + Node API + Supabase

Reconstrucción del código fuente de la app a partir del bundle compilado original:

- **Frontend:** Next.js 16 (App Router) + React 19 en `src/`.
- **Backend:** servidor Node/Express en `server/`, expuesto bajo `/api/*`.
- **Base de datos y archivos:** Supabase (Postgres + Storage privado).
- **Quita de fondo de fotos:** [BGNinja](https://bgninja.com/api.html), API gratuita sin clave (10 imágenes/día por IP).

> Todo el proyecto reconstruido vive en `rebuild/`. El dump original (`index.html`, `_next/`, imágenes, `sw.js`, etc.) queda intacto en la carpeta superior.

Con `npm run dev` se levantan los dos procesos a la vez: Next en `http://localhost:3000` y la API Node en `http://127.0.0.1:4000`. Next reescribe `/api/:path*` hacia la API, así que el navegador siempre usa el mismo origen.

## Puesta en marcha

Requisitos: Node.js 20+ (probado con Node 26) y npm. Todos los comandos se ejecutan dentro de `rebuild/`:

```bash
cd rebuild
npm install
```

### 1. Crear el proyecto de Supabase

1. Creá un proyecto en [supabase.com](https://supabase.com/dashboard).
2. Abrí **SQL Editor → New query**, pegá el contenido de [`supabase/schema.sql`](supabase/schema.sql) y ejecutalo.
   Eso crea:
   - tablas `users` y `dni` (con RLS activado, solo accesibles con la service role),
   - el bucket privado `dni-assets` para foto y firma.
3. En **Project Settings → API** copiá:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (solo se usa en el servidor, nunca la expongas en el cliente).

### 2. Variables de entorno

```bash
cp .env.example .env.local
```

Completá como mínimo `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `SESSION_SECRET`. El servidor Node carga `.env.local` y `.env` de la raíz (con `.env.local` teniendo prioridad), igual que Next.

Variables principales:

| Variable | Descripción |
| --- | --- |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Credenciales del servidor de Supabase. |
| `SUPABASE_STORAGE_BUCKET` | Bucket privado de imágenes (por defecto `dni-assets`). |
| `PORT` | Puerto de la API Node (por defecto `4000`). |
| `APP_URL` | URL pública del frontend. |
| `SESSION_SECRET` | Secreto largo y aleatorio para firmar la cookie de sesión (`miarg_session`, HttpOnly, 30 días). |
| `ADMIN_EMAILS` | Emails separados por coma que se crean como administradores al registrarse. |
| `BGNINJA_SRC` | Opcional: identificador de la integración que se envía a BGNinja (por defecto `mi-argentina`). |
| `BGNINJA_API_URL` | Opcional: endpoint de BGNinja (por defecto `https://bgninja.com/api/remove`). |

### 3. Correr en desarrollo

```bash
npm run dev
```

- App: `http://localhost:3000`
- API: `http://localhost:4000` (también accesible vía `http://localhost:3000/api/health`)

Otros scripts:

| Script | Qué hace |
| --- | --- |
| `npm run dev:web` / `npm run dev:server` | Levanta solo Next o solo la API. |
| `npm run build` / `npm start` | Build de producción y arranque de ambos procesos. |
| `npm run admin:grant -- correo@ejemplo.com` | Da permisos de administrador a un usuario ya registrado (`--revoke` para quitarlos). |

### 4. Acceso de administrador

Al registrarte con un email incluido en `ADMIN_EMAILS` la cuenta queda como administradora. Para una cuenta ya existente:

```bash
npm run admin:grant -- correo@ejemplo.com
```

El panel admin se abre tocando **tres veces seguidas el logo** de Mi Argentina en la pantalla de inicio (solo aparece si `GET /api/admin/auth` responde OK).

### 5. Quita de fondo con BGNinja (gratis, sin clave)

La app usa [BGNinja](https://bgninja.com/api.html): no requiere cuenta, API key ni configuración. `POST /api/remove-bg` envía la imagen a `https://bgninja.com/api/remove` y devuelve el PNG transparente como data URL.

- Límites del plan gratuito: **10 imágenes por día por IP**, 2 solicitudes simultáneas, hasta 99 MB / 30 MP.
- Si se agota el límite diario, hay concurrencia o el servicio falla, el registro y la edición del DNI siguen funcionando con la foto original.
- La API pide identificar la integración con el campo `src` (se envía `BGNINJA_SRC`, por defecto `mi-argentina`) y mostrar la leyenda **“Background removal by BGNinja”** con enlace a [bgninja.com](https://bgninja.com). Esa leyenda ya está en el pie de la pantalla de inicio.
- Si vas a usar volumen alto, BGNinja pide contactarlos antes.

## Endpoints de la API

| Método y ruta | Descripción |
| --- | --- |
| `GET /api/health` | Estado del servidor y de las integraciones configuradas. |
| `POST /api/auth/register` | Crea usuario + DNI, sube foto/firma a Storage y abre sesión. |
| `POST /api/auth/login` | Inicia sesión (cookie HttpOnly). |
| `POST /api/auth/logout` | Cierra sesión. |
| `GET /api/user/:id` | Datos del usuario autenticado (expira la activación si pasaron 24 h). |
| `PUT /api/dni/:id` | Actualiza datos del DNI y, si se envían, foto y firma. |
| `GET /api/dni/:id/assets` | URLs firmadas temporales de foto y firma (`fotoUrl`, `firmaUrl`, `refreshAfterMs`) para usuarios con DNI activo. |
| `POST /api/activate` | Activa el documento del usuario (gratis, sin tokens). |
| `POST /api/deactivate` | Desactiva el documento del usuario. |
| `POST /api/remove-bg` | Proxy a BGNinja (quita de fondo gratuita). |
| `GET /api/admin/auth` | Verifica permisos de administrador. |
| `GET /api/admin/users` · `GET /api/admin/users/:id` | Listado y ficha de usuario. |
| `POST /api/admin/activate` | Activa/desactiva un usuario. |

## Estructura del proyecto

```
rebuild/
  src/
    app/
      layout.jsx        # metadata, fuentes, service worker
      page.jsx          # shell de la app
      globals.css       # estilos compilados originales (Tailwind v4 + panel admin)
    components/         # pantallas reconstruidas (Home, Login, Registro, Tina, DNI, Admin, etc.)
    lib/                # store Zustand, API, formato, imágenes
    fonts/              # Helvetica Neue Extended del DNI
  server/
    index.js            # Express app + manejo de errores
    config.js           # carga de entorno y configuración
    lib/                # Supabase, auth, storage
    routes/             # auth, user, admin
    scripts/grant-admin.js
  supabase/schema.sql   # tablas, bucket, RLS y funciones RPC
  public/               # assets estáticos, manifest, service worker y offline.html
```

## Notas de la reconstrucción

- El bundle original era únicamente el frontend compilado; la API y el esquema SQL se reconstruyeron a partir de las llamadas y contratos que usa la app.
- Los archivos que no estaban en el dump original se completaron así:
  - `public/offline.html` (requerido por `sw.js`) y el video tutorial de instalación para iPhone (se quitó ese paso de la secuencia iOS).
  - `public/credenciales.webp`, `public/icons/logo-ojo.webp`, `logo-X.webp`, `logo-QR.webp` y las capturas de la secuencia de instalación iOS son **placeholders** con la paleta de la app; reemplazalos por los originales si los tenés.
  - `favicon-32.webp` y `apple-touch-icon.png` se derivaron de los íconos originales.
- El CSS de `globals.css` es el CSS compilado original; no hace falta Tailwind ni instalar los componentes de UI que no usa la página.
- La única diferencia visual intencional respecto del original es el crédito “Background removal by BGNinja” al pie de la pantalla de inicio, requerido por la API gratuita de quita de fondo.
