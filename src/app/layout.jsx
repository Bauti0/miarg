import { Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { StandaloneHomeButton } from "../components/StandaloneHomeButton";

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
        <StandaloneHomeButton />
        <script dangerouslySetInnerHTML={{ __html: SERVICE_WORKER_SCRIPT }} />
        <style>{"[data-nextjs-dialog-overlay], [data-nextjs-toast] { display: none !important; }"}</style>
      </body>
    </html>
  );
}
