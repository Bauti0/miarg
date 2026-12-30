"use client";

import React from "react";
import { AccountMenu } from "../components/HomeScreen";
import { AdminPanelScreen } from "../components/AdminPanelScreen";
import { AppHeader } from "../components/HomeScreen";
import { BottomNav } from "../components/HomeScreen";
import { CobrosScreen } from "../components/InfoScreens";
import { DniViewerScreen } from "../components/DocumentsScreen";
import { DocumentsScreen } from "../components/DocumentsScreen";
import { EditDniDrawer } from "../components/EditDniDrawer";
import { HijosScreen } from "../components/InfoScreens";
import { HomeScreen } from "../components/HomeScreen";
import { InstallGuideScreen } from "../components/InstallGuideScreen";
import { LoginScreen } from "../components/LoginScreen";
import { NovedadesScreen } from "../components/InfoScreens";
import { RegisterScreen } from "../components/RegisterScreen";
import { SaludScreen } from "../components/InfoScreens";
import { TelefonosScreen } from "../components/InfoScreens";
import { TinaScreen } from "../components/TinaScreen";
import { TrabajoScreen } from "../components/InfoScreens";
import { TramitesScreen } from "../components/InfoScreens";
import { TurnosScreen } from "../components/HomeScreen";
import { VehiculosScreen } from "../components/InfoScreens";
import { clearOrder } from "../lib/orders";
import { getOrder } from "../lib/orders";
import { isOrderResolved } from "../lib/orders";
import { saveOrder } from "../lib/orders";
import { useSession } from "../lib/store";

export default function MiArgentinaApp() {
  let { view: e, _hasHydrated: t, user: i, setUser: o, setView: r } = useSession(),
    a = "home" === e || "novedades" === e || "telefonos" === e || "tina" === e,
    x = (0, React.useRef)(null),
    h = (0, React.useRef)(null),
    u = (0, React.useRef)("home"),
    [f, g] = (0, React.useState)(null),
    [m, y] = (0, React.useState)(null),
    [j, v] = (0, React.useState)(false);
  (0, React.useLayoutEffect)(() => {
    "home" === e && i?.id && g(i.id);
  }, [e, i?.id]);
  let w =
    "home" === e || (!!i?.id && f === i?.id && "login" !== e && "register" !== e && "install-guide" !== e);
  ((0, React.useLayoutEffect)(() => {
    a && (x.current?.scrollTo(0, 0), window.scrollTo(0, 0));
  }, [e, a]),
    (0, React.useEffect)(() => {
      let e = () => v(window.matchMedia("(display-mode: standalone)").matches || true === navigator.standalone),
        t = (e) => {
          (e.preventDefault(), y(e));
        },
        i = () => {
          (v(true), y(null), "install-guide" === useSession.getState().view && r("home"));
        },
        n = window.matchMedia("(display-mode: standalone)");
      return (
        e(),
        window.addEventListener("beforeinstallprompt", t),
        window.addEventListener("appinstalled", i),
        n.addEventListener("change", e),
        () => {
          (window.removeEventListener("beforeinstallprompt", t),
            window.removeEventListener("appinstalled", i),
            n.removeEventListener("change", e));
        }
      );
    }, [r]));
  let k = async () => {
    if (!m) return false;
    y(null);
    try {
      await m.prompt();
      let e = await m.userChoice;
      if ("accepted" === e.outcome) return (v(true), r("home"), true);
    } catch (e) {
      console.error("No se pudo abrir el aviso de instalación:", e);
    }
    return false;
  };
  return ((0, React.useEffect)(() => {
    let e = () => {
      let e = document.querySelector("nextjs-portal");
      e instanceof HTMLElement && (e.style.display = "none");
    };
    e();
    let t = new MutationObserver(e);
    return (
      t.observe(document.body, {
        childList: true,
        subtree: true,
      }),
      () => t.disconnect()
    );
  }, []),
  (0, React.useEffect)(() => {
    if (!t || !i?.id) return;
    let e = false;
    return (
      fetch(`/api/user/${encodeURIComponent(i.id)}`, {
        cache: "no-store",
      })
        .then((t) => {
          e ||
            (401 !== t.status && 404 !== t.status) ||
            useSession.getState().logout({
              transition: "none",
            });
        })
        .catch(() => {}),
      () => {
        e = true;
      }
    );
  }, [t, i?.id]),
  (0, React.useEffect)(() => {
    if (!i?.id || !i.isActive || !i.activatedAt) return;
    let e = i.id,
      t = i.activatedAt,
      n = new Date(t).getTime() + 864e5,
      r = false,
      a = 0,
      s = async () => {
        if (Date.now() < n || Date.now() < a || r) return;
        let i = useSession.getState().user;
        if (i && i.id === e && i.isActive && i.activatedAt === t) {
          r = true;
          try {
            let i = await fetch("/api/tokens/deactivate", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  userId: e,
                  activatedAt: t,
                }),
              }),
              n = await i.json();
            if (409 === i.status && n.isActive && n.activatedAt) {
              let i = useSession.getState().user;
              (i?.id === e &&
                i.activatedAt === t &&
                o({
                  ...i,
                  isActive: true,
                  activatedAt: n.activatedAt,
                  tokens: "number" == typeof n.tokensLeft ? n.tokensLeft : i.tokens,
                }),
                (a = Date.now() + 15e3));
              return;
            }
            if (!i.ok || !n.success) throw Error(n.error || "No se pudo guardar el vencimiento");
            let r = useSession.getState().user;
            (r?.id === e &&
              r.activatedAt === t &&
              o({
                ...r,
                isActive: n.isActive,
                activatedAt: n.activatedAt ?? null,
                tokens: "number" == typeof n.tokensLeft ? n.tokensLeft : r.tokens,
              }),
              (a = 0));
          } catch {
            a = Date.now() + 15e3;
          } finally {
            r = false;
          }
        }
      },
      l = () => {
        "hidden" !== document.visibilityState && ((a = 0), s());
      };
    s();
    let d = setInterval(s, 1e3);
    return (
      window.addEventListener("focus", l),
      document.addEventListener("visibilitychange", l),
      () => {
        (clearInterval(d),
          window.removeEventListener("focus", l),
          document.removeEventListener("visibilitychange", l));
      }
    );
  }, [i?.id, i?.isActive, i?.activatedAt, o]),
  (0, React.useEffect)(() => {
    let e = new URLSearchParams(window.location.search),
      t = e.get("payment_success"),
      n = e.get("payment_failure"),
      a = e.get("payment_pending"),
      p = e.get("app_order_id") || e.get("order_id");
    if ("true" === t || "true" === a) {
      let e;
      if (!i?.id) return void r("login");
      let t = i.id,
        n = p ?? getOrder(t);
      (n && !getOrder(t) && saveOrder(t, n),
        r("tina", {
          transition: "none",
        }));
      let a = new AbortController(),
        x = [3e3, 8e3, 18e3],
        h = async (i) => {
          try {
            let e = await fetch("/api/mercadopago/verify-payment", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(
                  n
                    ? {
                        orderId: n,
                      }
                    : {},
                ),
                signal: AbortSignal.any([a.signal, AbortSignal.timeout(25e3)]),
              }),
              i = await e.json();
            if (a.signal.aborted || useSession.getState().user?.id !== t) return;
            if (isOrderResolved(n, i)) {
              let r = useSession.getState().user;
              (r?.id === t &&
                e.ok &&
                "number" == typeof i.tokens &&
                o({
                  ...r,
                  tokens: i.tokens,
                  tokenDebt: i.tokenDebt,
                }),
                clearOrder(t, n),
                window.history.replaceState({}, "", window.location.pathname));
              return;
            }
            if (401 === e.status || 429 === e.status) return;
          } catch {}
          n &&
            !a.signal.aborted &&
            i < x.length &&
            (e = setTimeout(() => {
              h(i + 1);
            }, x[i]));
        };
      return (
        h(0),
        () => {
          (a.abort(), clearTimeout(e));
        }
      );
    }
    "true" === n &&
      (i?.id && p && saveOrder(i.id, p),
      r("tina"),
      window.history.replaceState({}, "", window.location.pathname));
  }, [i?.id, o, r]),
  t) ? (
    <div
      className={`min-h-screen w-full flex justify-center bg-white${a ? " app-viewport--tabs" : ""}${"home" === e ? " app-viewport--home" : ""}`}
    >
      <div
        ref={x}
        className={`app-shell${a ? " app-shell--tabs" : ""}${"home" === e ? " app-shell--home" : ""}`}
      >
        {a && (
          <AppHeader
            onLogoTap={"home" === e ? () => h.current?.() : void 0}
            onMenuClick={() => {
              (a && (u.current = e), r("menu"), window.scrollTo(0, 0));
            }}
          />
        )}
        {"login" === e && <LoginScreen />}
        {"register" === e && <RegisterScreen />}
        {"install-guide" === e && <InstallGuideScreen isInstalled={j} canInstall={!!m} onInstall={k} />}
        {w && <HomeScreen key={i?.id ?? "guest"} visible={"home" === e} logoTapRef={h} />}
        {"menu" === e && <AccountMenu onBack={() => r(u.current)} />}
        {"documentos" === e && <DocumentsScreen />}
        {"dni-viewer" === e && <DniViewerScreen />}
        {"admin" === e && <AdminPanelScreen />}
        {"novedades" === e && <NovedadesScreen />}
        {"telefonos" === e && <TelefonosScreen />}
        {"salud" === e && <SaludScreen />}
        {"cobros" === e && <CobrosScreen />}
        {"hijos" === e && <HijosScreen />}
        {"tramites" === e && <TramitesScreen />}
        {"turnos" === e && <TurnosScreen />}
        {"trabajo" === e && <TrabajoScreen />}
        {"vehiculos" === e && <VehiculosScreen />}
        {"tina" === e && <TinaScreen isAppInstalled={j} canInstall={!!m} onInstall={k} />}
        <EditDniDrawer />
      </div>
      {a && <BottomNav activeTab={e} />}
    </div>
  ) : (
    <div className="min-h-screen w-full flex justify-center bg-white">
      <div className="app-shell" />
    </div>
  );
}
