# Prompt para migrar MiArgentina de Next.js (App Router) a React + Vite (SPA)

## Objetivo
Migrar el frontend a **React 18 + Vite + React Router v6** manteniendo:
- **Servidor Express igual** (puerto 4000, sin cambios)
- **Estética 1:1 idéntica** (mismo CSS, mismos componentes visuales)
- **Mismas funciones** (lógica de negocio idéntica)
- **SPA pura** (sin SSR, sin SSG, sin Image Optimization de Next)

---

## Estructura actual a migrar

```
miarg-main/
├── src/
│   ├── app/
│   │   ├── page.jsx          # Entry point + routing condicional
│   │   ├── layout.jsx        # HTML shell, fuentes, metadata
│   │   └── globals.css       # Estilos globales + variables CSS
│   ├── components/           # 12 componentes (todos "use client")
│   │   ├── HomeScreen.jsx    # Pantalla principal (login/register/admin)
│   │   ├── EditDniDrawer.jsx # Drawer editar DNI (foto, firma, campos)
│   │   ├── DniCard.jsx       # Tarjeta DNI visual (front/back flip)
│   │   ├── LoginScreen.jsx
│   │   ├── RegisterScreen.jsx
│   │   ├── DocumentsScreen.jsx
│   │   ├── AdminPanelScreen.jsx
│   │   ├── AdminInsights.jsx
│   │   ├── InfoScreens.jsx
│   │   ├── InstallGuideScreen.jsx
│   │   ├── TinaScreen.jsx
│   │   └── ErrorBoundary.jsx
│   ├── lib/
│   │   ├── store.js          # Zustand store (session, user, navegación)
│   │   ├── images.js         # resize, base64, removeBackground
│   │   ├── format.js         # formateadores DNI
│   │   ├── viewTransition.js # Animaciones View Transition API
│   │   └── api.js            # fetch wrappers
│   └── fonts/
│       └── helvetica-neue-ext.otf
├── public/                   # Assets estáticos (imágenes, icons, sw.js, manifest)
├── server/                   # Express API (NO TOCAR)
│   ├── index.js              # Entry server
│   ├── routes/               # auth, user, admin
│   └── lib/                  # supabase, storage, users, auth
├── next.config.mjs           # Config Next (rewrites, headers, PWA)
├── package.json
└── .env.local
```

---

## Cambios clave Next.js → React+Vite

| Aspecto | Next.js (actual) | React + Vite (target) |
|---------|------------------|----------------------|
| **Routing** | `src/app/page.jsx` condicional + `window.location` | `react-router-dom` v6 (`BrowserRouter`, `Routes`, `Route`) |
| **Entry HTML** | `layout.jsx` genera `<html>` | `index.html` + `main.jsx` mount en `#root` |
| **CSS Global** | `globals.css` importado en layout | `main.css` importado en `main.jsx` |
| **Assets** | `public/` + `next/image` | `public/` + `<img>` nativo (ya se usa) |
| **API Calls** | `/api/*` reescrito a `http://localhost:4000` | Proxy Vite `/api` → `http://localhost:4000` |
| **Build** | `next build` → `out/` estático | `vite build` → `dist/` SPA |
| **Dev** | `next dev` (Turbopack) | `vite` (HMR nativo) |
| **Fonts** | `next/font` o local en `public/fonts` | `@font-face` en CSS + `public/fonts/` |
| **PWA** | `next-pwa` + `public/sw.js` | `vite-plugin-pwa` + Workbox |
| **Env vars** | `process.env.NEXT_PUBLIC_*` | `import.meta.env.VITE_*` |

---

## Pasos de migración

### 1. Inicializar proyecto Vite
```bash
npm create vite@latest miarg-react -- --template react
cd miarg-react
npm install
```

### 2. Dependencias a instalar
```bash
# Router + State + Icons + Utils
npm install react-router-dom zustand lucide-react qrcode.react

# Dev: PWA + TypeScript opcional
npm install -D vite-plugin-pwa workbox-window
```

### 3. Copiar archivos (mantener estructura)

**Copiar tal cual:**
```
src/components/           → src/components/
src/lib/                  → src/lib/
src/fonts/                → src/fonts/
public/                   → public/  (TODO: icons, images, sw.js, manifest.json)
```

**Adaptar:**
```
src/app/globals.css       → src/index.css        (importar en main.jsx)
src/app/layout.jsx        → public/index.html    (meta tags, fonts, preconnect)
src/app/page.jsx          → src/App.jsx          (Routing con React Router)
```

### 4. `src/main.jsx` (entry point)
```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'           // globals.css renombrado
import 'helvetica-neue-ext.otf' // si usa import CSS, o @font-face en index.css

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
```

### 5. `src/App.jsx` (routing principal)
```jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import { useSession } from './lib/store'
import { HomeScreen } from './components/HomeScreen'
import { LoginScreen } from './components/LoginScreen'
import { RegisterScreen } from './components/RegisterScreen'
import { DocumentsScreen } from './components/DocumentsScreen'
import { AdminPanelScreen } from './components/AdminPanelScreen'
import { InstallGuideScreen } from './components/InstallGuideScreen'
import { TinaScreen } from './components/TinaScreen'
import { InfoScreens } from './components/InfoScreens'
import { ErrorBoundary } from './components/ErrorBoundary'

// Rutas protegidas
function ProtectedRoute({ children, requiredRole }) {
  const { user, screen } = useSession()
  if (!user) return <Navigate to="/login" replace />
  if (requiredRole === 'admin' && !user.isAdmin) return <Navigate to="/" replace />
  return children
}

// Layout principal con ErrorBoundary
function AppLayout() {
  const { screen, setScreen } = useSession()
  
  return (
    <ErrorBoundary fallback={<div>Error crítico. Recargá la página.</div>}>
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/register" element={<RegisterScreen />} />
        <Route path="/install-guide" element={<InstallGuideScreen />} />
        <Route path="/tina" element={<TinaScreen />} />
        <Route path="/info/:slug" element={<InfoScreens />} />
        
        {/* Rutas autenticadas */}
        <Route element={<ProtectedRoute><HomeScreen /></ProtectedRoute>}>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/documents" element={<DocumentsScreen />} />
        </Route>
        
        {/* Admin */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminPanelScreen />
            </ProtectedRoute>
          } 
        />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  )
}

export default function App() {
  return <AppLayout />
}
```

**Nota**: El store actual (`store.js`) usa `screen` para navegación condicional en `page.jsx`. Con React Router, la URL es la fuente de verdad. Opciones:
- **Opción A**: Migrar store a usar `useNavigate` + `useLocation` (recomendado)
- **Opción B**: Mantener `screen` en store y sincronizar con `useEffect` + `navigate`

### 6. `vite.config.js`
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'logo.svg', 'perfil.webp'],
      manifest: {
        name: 'Mi Argentina',
        short_name: 'MiArg',
        start_url: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#362FC1',
        icons: [
          { src: '/icons/icon-192.webp', sizes: '192x192', type: 'image/webp' },
          { src: '/icons/icon-512.webp', sizes: '512x512', type: 'image/webp' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,webp,svg,woff2}'],
        runtimeCaching: [
          { urlPattern: /^https:\/\/wydbodzxysxbsxwokbrd\.supabase\.co\/.*/, handler: 'NetworkFirst' },
          { urlPattern: /\/api\/.*/, handler: 'NetworkOnly' },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'zustand'],
          ui: ['lucide-react', 'qrcode.react'],
        },
      },
    },
  },
})
```

### 7. `public/index.html` (basado en `layout.jsx`)
```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#362FC1" />
  <meta name="description" content="Mi Argentina - DNI Digital" />
  <link rel="icon" type="image/svg+xml" href="/logo.svg" />
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
  <link rel="manifest" href="/manifest.json" />
  <title>Mi Argentina</title>
  <!-- Preconnect para Supabase -->
  <link rel="preconnect" href="https://wydbodzxysxbsxwokbrd.supabase.co" />
  <link rel="preconnect" href="https://bgninja.com" />
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
```

### 8. `src/index.css` (basado en `globals.css`)
- Copiar **todo el contenido** de `src/app/globals.css`
- Ajustar rutas de fuentes: `@font-face { src: url('/fonts/helvetica-neue-ext.otf') }`
- Mover `public/fonts/` → `public/fonts/` (igual) o `src/fonts/` con import

### 9. Adaptar `src/lib/api.js`
```js
// Antes: fetch('/api/...')  (Next reescribe)
// Ahora: fetch('/api/...')  (Vite proxy reescribe a :4000)
// No cambia el código si el proxy está configurado en vite.config.js
```

### 10. Adaptar `src/lib/store.js`
- Reemplazar navegación por `screen` con `useNavigate` / `useLocation` de React Router
- Mantener estado de sesión (`user`, `token`, `menuOpen`, `dni` data)
- Exponer `navigateTo(path)` en lugar de `setScreen(name)`

```js
// Ejemplo store adaptado
import { create } from 'zustand'
import { useNavigate, useLocation } from 'react-router-dom' // NO usar hooks aquí

// Store SIN hooks de router
export const useSession = create((set, get) => ({
  user: null,
  menuOpen: false,
  dni: null,
  // ... resto del estado
  
  // Acciones
  login: (user) => set({ user }),
  logout: () => set({ user: null, dni: null }),
  setMenuOpen: (v) => set({ menuOpen: v }),
  updateDni: (data) => set((s) => ({ dni: { ...s.dni, ...data } })),
}))

// Hook helper para navegación (usar en componentes)
export function useAppNavigate() {
  const navigate = useNavigate()
  const location = useLocation()
  return {
    navigate,
    location,
    go: (path) => navigate(path),
    goHome: () => navigate('/'),
    goLogin: () => navigate('/login'),
    goDocuments: () => navigate('/documents'),
    goAdmin: () => navigate('/admin'),
  }
}
```

### 11. Variables de entorno
```env
# .env.local (Vite usa VITE_ prefix)
VITE_SUPABASE_URL=https://wydbodzxysxbsxwokbrd.supabase.co
VITE_API_URL=http://localhost:4000
# NO exponer SERVICE_ROLE_KEY en cliente
```

En código: `import.meta.env.VITE_SUPABASE_URL`

### 12. Scripts `package.json`
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext js,jsx"
  }
}
```

---

## Checklist de verificación 1:1

### Visual (pixel-perfect)
- [ ] Colores exactos (`#362FC1`, `#3333cc`, `#b3261e`, etc.)
- [ ] Tipografía Helvetica Neue Ext (misma carga, mismos pesos)
- [ ] Espaciados, bordes, sombras, border-radius idénticos
- [ ] Animaciones: flip DNI, drawer slide, View Transition API
- [ ] Responsive breakpoints iguales
- [ ] Icons Lucide mismos tamaños/colores
- [ ] Estados: hover, focus, disabled, loading

### Funcional
- [ ] Login / Register / Logout
- [ ] Sesión persistente (cookie httpOnly + JWT en localStorage fallback)
- [ ] Editar DNI: foto (subir, quitar fondo), firma (canvas), campos
- [ ] Documentos: lista, QR compartido, refresh automático
- [ ] Admin: lista usuarios, activar/desactivar, detalle
- [ ] Pantallas info / Tina / Install Guide
- [ ] PWA: install prompt, service worker, offline.html
- [ ] Remove background (BGNinja) → data URL base64

### Técnico
- [ ] Proxy `/api` → `localhost:4000` funciona en dev
- [ ] Build genera `dist/` servible estático
- [ ] Service worker registra y cachea assets
- [ ] Manifest.json correcto (icons, theme_color)
- [ ] No errores consola (hydration, CORS, CSP)
- [ ] Fonts cargan sin CORS error

---

## Archivos que NO cambian (servidor)
```
server/                          # TODO intacto
├── index.js
├── config.js
├── routes/auth.js
├── routes/user.js
├── routes/admin.js
├── lib/supabase.js
├── lib/storage.js     ← ya guarda base64 en DB
├── lib/users.js
├── lib/auth.js
├── lib/http.js
└── scripts/grant-admin.js
```

---

## Comandos finales

```bash
# Desarrollo (terminal 1: server, terminal 2: client)
cd miarg-main/server && npm run dev      # Puerto 4000
cd miarg-react && npm run dev            # Puerto 3000 (proxy a 4000)

# Producción
cd miarg-react && npm run build          # Genera dist/
# Servir dist/ con nginx/vercel/netlify + server aparte
```

---

## Notas importantes

1. **`next.config.mjs` rewrites** → `vite.config.js` proxy
2. **`"use client"`** → innecesario en Vite (todo es client)
3. **`next/image`** → no se usa (componentes ya usan `<img>` nativo)
4. **`next/font`** → `@font-face` en CSS
5. **View Transition API** → funciona igual (navegador nativo)
6. **Zustand store** → mantener, solo adaptar navegación
7. **Cookies httpOnly** → siguen funcionando (same-site + proxy)
8. **PWA** → `vite-plugin-pwa` genera SW + manifest automáticamente

---

## Estructura final esperada

```
miarg-react/
├── public/
│   ├── icons/           # todos los .webp actuales
│   ├── fonts/           # helvetica-neue-ext.otf
│   ├── logo.svg
│   ├── manifest.json
│   ├── sw.js            # generado por Workbox
│   ├── offline.html
│   └── index.html
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css        # globals.css completo
│   ├── components/      # 12 componentes SIN "use client"
│   ├── lib/             # store, images, format, api, viewTransition
│   └── fonts/           # opcional, si se importa via JS
├── vite.config.js
├── package.json
└── .env.local
```

---

**¿Listo para empezar?** Copia este prompt a un nuevo chat y dile al agente que lo ejecute paso a paso.