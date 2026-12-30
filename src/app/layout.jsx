import { Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const helveticaNeueExt = localFont({
  src: "../fonts/helvetica-neue-ext.otf",
  variable: "--font-dni",
  display: "swap",
  fallback: ["Arial"],
});

export const metadata = {
  title: "Mi Argentina",
  description: "Registrate para obtener tu DNI digital",
  applicationName: "Mi Argentina",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Mi Argentina",
    statusBarStyle: "default",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
  icons: {
    icon: [
      { url: "/icons/favicon-32.webp", sizes: "32x32", type: "image/webp" },
      { url: "/icons/icon-192.webp", sizes: "192x192", type: "image/webp" },
      { url: "/icons/icon-512.webp", sizes: "512x512", type: "image/webp" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png" }],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#362FC1",
};

const SERVICE_WORKER_SCRIPT = `
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
        let checkedAt = 0;
        const checkForUpdates = () => {
          if (!navigator.onLine || Date.now() - checkedAt < 60000) return;
          checkedAt = Date.now();
          registration.update().catch(() => {});
        };
        checkForUpdates();
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') checkForUpdates();
        });
        window.addEventListener('online', checkForUpdates);
      } catch { /* No service worker (e.g. HTTP on a LAN); online app still works. */ }
    });
  }
`;

export default function RootLayout({ children }) {
  // Botón de emergencia solo para iPhone en modo "Agregar a inicio" (standalone):
  // como no hay barra de navegación del navegador, este botón permite volver al inicio
  // desde cualquier pantalla y no quedar atrapado si una página no carga.
  let [standalone, setStandalone] = React.useState(false);
  React.useEffect(() => {
    setStandalone(
      navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches === true
    );
  }, []);

  return (
    <html lang="es" translate="no">
      <body
        className={`${inter.variable} ${helveticaNeueExt.variable} antialiased`}
        style={{
          fontFamily:
            "var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif",
        }}
      >
        {children}
        {standalone && (
          <button
            onClick={() => {
              window.location.href = "/";
            }}
            aria-label="Volver al inicio"
            style={{
              position: "fixed",
              bottom: 16,
              right: 16,
              zIndex: 9999,
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "#362FC1",
              color: "#fff",
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              lineHeight: 1,
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
              fontFamily: "var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif",
            }}
          >
            ↩
          </button>
        )}
        <script dangerouslySetInnerHTML={{ __html: SERVICE_WORKER_SCRIPT }} />
        <style>{"[data-nextjs-dialog-overlay], [data-nextjs-toast] { display: none !important; }"}</style>
      </body>
    </html>
  );
}
