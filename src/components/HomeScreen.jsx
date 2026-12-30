"use client";

import React from "react";
import { FONT_STACK } from "../lib/format";
import {
  Menu,
  UserRound,
  UsersRound,
  Smartphone,
  CirclePlus,
  LockKeyhole,
  FileSearch,
  LogIn,
  House,
  ArrowLeft,
  Check,
  Bell,
  ShieldOff,
} from "lucide-react";
import { createPortal } from "react-dom";
import { useSession } from "../lib/store";

export function EmptySlot() {
  return null;
}
export function AppHeader({ onLogoTap: e, onMenuClick: t }) {
  return (
    <div className="app-header">
      <button
        onClick={t}
        aria-label="Abrir menú"
        style={{
          background: "none",
          border: "none",
          color: "#fff",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Menu size={26} color="#fff" />
      </button>
      <span
        className="app-header-brand"
        onClick={e}
        style={{
          cursor: e ? "pointer" : "default",
          userSelect: "none",
        }}
      >
        <img src="/logo.svg" alt="miArgentina" />
      </span>
      <div
        style={{
          borderRadius: "50%",
          overflow: "hidden",
        }}
      >
        <img
          src="/icons/profile-user.webp"
          alt="Perfil"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
    </div>
  );
}
export function AccountMenu({ onBack: e }) {
  let t = useSession((e) => e.user?.dni),
    i = [t?.nombre, t?.apellido].filter(Boolean).join(" ").trim() || "Usuario",
    o = t?.dniNumero?.replace(/\D/g, ""),
    r = o ? `20${o}1` : "—",
    a = [
      [
        {
          label: "Mi perfil",
          glyph: "profile",
          icon: <UserRound preserveAspectRatio="none" />,
        },
        {
          label: "Hijos/as asociados",
          glyph: "children",
          icon: <UsersRound preserveAspectRatio="none" />,
        },
        {
          label: "Suscribir servicios",
          glyph: "subscribe",
          icon: (
            <span className="account-menu-phone">
              <Smartphone preserveAspectRatio="none" />
              <CirclePlus />
            </span>
          ),
        },
      ],
      [
        {
          label: "Seguridad y privacidad",
          glyph: "security",
          icon: <LockKeyhole preserveAspectRatio="none" />,
        },
      ],
      [
        {
          label: "Acerca de",
          glyph: "about",
          icon: <span className="account-menu-mi">mi</span>,
        },
        {
          label: "Términos y condiciones",
          glyph: "terms",
          icon: <FileSearch />,
        },
      ],
      [
        {
          label: "Cerrar sesión",
          glyph: "logout",
          icon: <LogIn preserveAspectRatio="none" />,
        },
        {
          label: "Volver al inicio",
          glyph: "home",
          icon: <House />,
        },
      ],
    ];
  return (
    <main className="account-menu-view">
      <div className="account-menu-hero">
        <div className="account-menu-heading">
          <button type="button" onClick={e} aria-label="Cerrar menú">
            <ArrowLeft aria-hidden="true" />
          </button>
          <img src="/logo.svg" alt="miArgentina" />
        </div>
        <div className="account-menu-identity">
          <div className="account-menu-avatar" aria-hidden="true">
            <svg viewBox="0 0 80 80" focusable="false">
              <circle cx="40" cy="40" r="40" fill="#d0d0d0" />
              <path
                d="M40 9c-9.4 0-15.2 7.6-15.2 17.5 0 8.1 3 14.4 7.1 18.1v8.1L13 62.2A16 16 0 0 0 1 80h77a16 16 0 0 0-9-13.8L48.1 53.7v-8.1c4.1-3.7 7.1-10 7.1-18.1C55.2 16.6 49.4 9 40 9Z"
                fill="#707172"
              />
            </svg>
            <span className="account-menu-check">
              <Check />
            </span>
          </div>
          <div className="account-menu-person">
            <h1>{i}</h1>
            <p className="account-menu-cuil">
              {"CUIL: "}
              {r}
            </p>
            <p className="account-menu-valid">Identidad validada</p>
          </div>
        </div>
      </div>
      <div className="account-menu-sections">
        {a.map((e, t) => (
          <ul key={t} className={`account-menu-section account-menu-section--${t}`}>
            {e.map((e) => (
              <li key={e.label} className="account-menu-row">
                <span
                  className={`account-menu-row-icon account-menu-row-icon--${e.glyph}`}
                  aria-hidden="true"
                >
                  {e.icon}
                </span>
                <span>{e.label}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </main>
  );
}
export function BottomNav({ activeTab: e }) {
  let { setView: t, user: i } = useSession(),
    o = !!(i && !i.isActive);
  if (typeof document === "undefined") return null;
  let r = (
    <div
      className="app-bottom-nav"
      style={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "100%",
        background: "#fff",
        display: "flex",
        flexDirection: "column",
        zIndex: 50,
      }}
    >
      <div className="bottom-nav-items">
        {[
          {
            key: "home",
            label: "Inicio",
            icon: "/icons/logo-CASA.webp",
            iconStyle: {
              height: "30px",
              width: "26px",
            },
            action: () =>
              t("home", {
                transition: "none",
              }),
          },
          {
            key: "novedades",
            label: "Novedades",
            icon: "/icons/novedadesGRIS.webp",
            activeIcon: "/icons/novedadesVIOLETA.webp",
            iconStyle: {
              height: "37px",
              width: "80px",
              marginLeft: "3px",
            },
            action: () =>
              t("novedades", {
                transition: "none",
              }),
          },
          {
            key: "telefonos",
            label: "Teléfonos",
            icon: "/icons/logo-TELEFONO.webp",
            iconStyle: {
              height: "37px",
              width: "50px",
              marginLeft: "-3px",
            },
            action: () =>
              t("telefonos", {
                transition: "none",
              }),
          },
          {
            key: "tina",
            label: "Tina",
            icon: "/icons/logo-USUARIO.webp",
            activeIcon: "/icons/logo-USUARIO.webp",
            iconStyle: {
              height: "30px",
              width: "24px",
            },
            action: () =>
              t("tina", {
                transition: "none",
              }),
          },
        ].map((t) => {
          let i = e === t.key,
            r = "tina" === t.key && o;
          return (
            <button
              key={t.key}
              onClick={t.action}
              className="bottom-nav-tab"
              aria-current={i ? "page" : void 0}
              aria-label={r ? "Tina: documento inactivo. Activá tu documento." : t.label}
              title={r ? "Documento inactivo: entrá a Tina para activarlo" : void 0}
              style={{
                background: r ? "#fff0b3" : "none",
                border: r ? "2px solid #e5b349" : "2px solid transparent",
                borderRadius: "10px",
              }}
            >
              <div className={`bottom-nav-icon-slot${t.activeIcon ? " bottom-nav-icon-slot--layered" : ""}`}>
                {"tina" === t.key ? (
                  <img
                    src={t.icon}
                    alt=""
                    aria-hidden="true"
                    style={{
                      ...t.iconStyle,
                      maxWidth: "100%",
                      objectFit: "contain",
                    }}
                  />
                ) : (
                  <>
                    <span
                      aria-hidden="true"
                      className="bottom-nav-icon"
                      style={{
                        ...t.iconStyle,
                        color: i ? "#362FC1" : "#757575",
                        WebkitMaskImage: `url("${t.icon}")`,
                        maskImage: `url("${t.icon}")`,
                        opacity: t.activeIcon && i ? 0 : 1,
                      }}
                    />
                    {t.activeIcon && (
                      <span
                        aria-hidden="true"
                        className="bottom-nav-icon"
                        style={{
                          ...t.iconStyle,
                          color: "#362FC1",
                          WebkitMaskImage: `url("${t.activeIcon}")`,
                          maskImage: `url("${t.activeIcon}")`,
                          opacity: +!!i,
                        }}
                      />
                    )}
                  </>
                )}
                {r && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      top: "1px",
                      left: "calc(50% + 9px)",
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                      background: "#8a4600",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      fontWeight: 800,
                      fontFamily: FONT_STACK,
                    }}
                  >
                    !
                  </span>
                )}
              </div>
              <span
                className="bottom-nav-label"
                style={{
                  color: r ? "#703c00" : i ? "#362FC1" : "#757575",
                  fontWeight: r || i ? 700 : 600,
                  fontFamily: FONT_STACK,
                }}
              >
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
  return createPortal(r, document.body);
}
export function HomeScreen({ visible: e, logoTapRef: t }) {
  let { user: i, setView: o } = useSession(),
    r = i?.dni?.nombre || "Usuario",
    a = i?.isActive ?? false,
    s = (0, React.useRef)(0),
    l = (0, React.useRef)(null),
    [d, c] = (0, React.useState)(false),
    [x, h] = (0, React.useState)(""),
    [u, f] = (0, React.useState)(false),
    g = () => {
      ((s.current += 1),
        l.current && clearTimeout(l.current),
        (l.current = setTimeout(() => {
          s.current = 0;
        }, 500)),
        s.current >= 3 && ((s.current = 0), l.current && clearTimeout(l.current), c(true), h("")));
    };
  ((0, React.useEffect)(
    () => (
      (t.current = g),
      () => {
        t.current = null;
      }
    ),
    [g, t],
  ),
    (0, React.useEffect)(() => {
      !e && (c(false), (s.current = 0), l.current && clearTimeout(l.current));
    }, [e]));
  let m = async () => {
      (f(true), h(""));
      try {
        (await fetch("/api/admin/auth")).ok
          ? (c(false), o("admin"))
          : h("Esta cuenta no tiene permisos de administrador");
      } catch {
        h("No se pudo verificar la cuenta");
      } finally {
        f(false);
      }
    },
    y = () => {
      (o("turnos"),
        window.scrollTo({
          top: 0,
          behavior: "instant",
        }));
    },
    j = [
      {
        icon: "/icons/serv-tramites.webp",
        label: "Documentos",
        action: () => {
          o("documentos");
        },
        w: 49,
        h: 49,
        scale: 1.8,
      },
      {
        icon: "/icons/serv-vehiculos.webp",
        label: "Vehículos",
        action: () => o("vehiculos"),
        w: 62,
        h: 64,
        scale: 1.8,
      },
      {
        icon: "/icons/serv-trabajo.webp",
        label: "Trabajo",
        action: () => o("trabajo"),
        w: 42,
        h: 44,
        scale: 1.8,
      },
      {
        icon: "/icons/serv-salud.webp",
        label: "Salud",
        action: () => o("salud"),
        w: 52,
        h: 52,
        scale: 1,
      },
      {
        icon: "/icons/serv-cobros.webp",
        label: "Cobros",
        action: () => o("cobros"),
        w: 48,
        h: 48,
        scale: 1.8,
      },
      {
        icon: "/icons/serv-documentos.webp",
        label: "Trámites",
        action: () => o("tramites"),
        w: 48,
        h: 48,
        scale: 1.8,
      },
      {
        icon: "/icons/serv-turnos.webp",
        label: "Turnos",
        action: y,
        w: 52,
        h: 52,
        scale: 1,
      },
      {
        icon: "/icons/serv-hijos.webp",
        label: "Hijos",
        action: () => o("hijos"),
        w: 45,
        h: 45,
        scale: 1.8,
      },
    ];
  return (
    <div
      className="home-view app-screen"
      hidden={!e}
      inert={!e}
      aria-hidden={!e}
      style={{
        backgroundColor: "#f0f0f0",
        display: e ? void 0 : "none",
      }}
    >
      <div className="home-greeting">
        <h1>
          {"¡Hola "}
          {r}!
        </h1>
      </div>
      <div className="home-turnos">
        <div className="home-turnos-art" aria-hidden="true">
          <img src="/card-turnos.webp" alt="" />
        </div>
        <div className="home-turnos-copy">
          <p>No tenés turnos programados.</p>
          <button onClick={y}>Solicitalo acá</button>
        </div>
      </div>
      {!a && (
        <div
          style={{
            background: "#fff3e0",
            margin: "16px var(--home-gutter) 0",
            borderRadius: "10px",
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            border: "1px solid #ffcc80",
            cursor: "pointer",
          }}
          onClick={() => o("tina")}
        >
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              background: "#ff9800",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Bell size={18} color="#fff" />
          </div>
          <div>
            <p
              style={{
                margin: 0,
                fontSize: "14px",
                fontWeight: 600,
                color: "#e65100",
                fontFamily: FONT_STACK,
              }}
            >
              Documento inactivo
            </p>
            <p
              style={{
                margin: "2px 0 0",
                fontSize: "12px",
                color: "#bf360c",
                fontFamily: FONT_STACK,
                lineHeight: 1.4,
              }}
            >
              {"Activá tu documento desde la sección "}
              <strong>Tina</strong>
              {" para ver tu DNI digital."}
            </p>
          </div>
        </div>
      )}
      {a ? (
        <div className="home-credentials">
          <p>¡Todas tus credenciales están al día!</p>
          <div className="home-credentials-art" aria-hidden="true">
            <img src="/credenciales.webp" alt="" />
          </div>
        </div>
      ) : (
        <EditDataHint className="home-document-edit-hint" />
      )}
      <section className="home-services" aria-labelledby="home-services-title">
        <h2 id="home-services-title">¿Qué necesitás hoy?</h2>
        <div className="home-service-grid">
          {j.map((e, t) => (
            <button key={t} onClick={e.action} className="home-service">
              <div className="home-service-icon" aria-hidden="true">
                <img
                  src={e.icon}
                  alt=""
                  style={{
                    width: `calc(${e.w * e.scale} * var(--home-unit))`,
                    height: `calc(${e.h * e.scale} * var(--home-unit))`,
                  }}
                />
              </div>
              <span>{e.label}</span>
            </button>
          ))}
        </div>
      </section>
      <div className="home-carousel hide-scrollbar" tabIndex={0} aria-label="Novedades y recordatorios">
        <div>
          <img src="/perfil.webp" alt="Mantené tu perfil actualizado" />
        </div>
        <div className="home-subscribe-card">
          <div className="home-subscribe-art" aria-hidden="true">
            <img src="/cartel-secundario.webp" alt="" />
          </div>
          <div className="home-subscribe-copy">
            <h3>Subscribí servicios</h3>
            <p>Elegí los servicios que querés ver en la aplicación</p>
          </div>
        </div>
      </div>
      <footer className="home-credit">
        <a href="https://bgninja.com" target="_blank" rel="noopener noreferrer">
          Background removal by BGNinja
        </a>
      </footer>
      {d && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
          }}
          onClick={() => c(false)}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "24px",
              width: "85%",
              maxWidth: "320px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                textAlign: "center",
                marginBottom: "16px",
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  background: "#362FC1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 12px",
                }}
              >
                <ShieldOff size={24} color="#fff" />
              </div>
              <h3
                style={{
                  margin: 0,
                  fontSize: "18px",
                  fontWeight: 700,
                  color: "#212121",
                  fontFamily: FONT_STACK,
                }}
              >
                Acceso Admin
              </h3>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "13px",
                  color: "#757575",
                  fontFamily: FONT_STACK,
                }}
              >
                El acceso se valida con tu cuenta
              </p>
            </div>
            {x && (
              <p
                style={{
                  margin: "0 0 8px",
                  fontSize: "13px",
                  color: "#f44336",
                  fontFamily: FONT_STACK,
                  textAlign: "center",
                }}
              >
                {x}
              </p>
            )}
            <div
              style={{
                display: "flex",
                gap: "10px",
              }}
            >
              <button
                onClick={() => c(false)}
                style={{
                  flex: 1,
                  padding: "12px",
                  border: "2px solid #e0e0e0",
                  borderRadius: "10px",
                  background: "#fff",
                  color: "#757575",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: FONT_STACK,
                }}
              >
                Cancelar
              </button>
              <button
                onClick={m}
                disabled={u}
                style={{
                  flex: 1,
                  padding: "12px",
                  border: "none",
                  borderRadius: "10px",
                  background: "#362FC1",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: u ? "wait" : "pointer",
                  fontFamily: FONT_STACK,
                }}
              >
                {u ? "Verificando…" : "Verificar acceso"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export function TurnosScreen() {
  let { setView: e } = useSession();
  return (
    <div className="turnos-view app-screen">
      <header className="documents-header">
        <button
          onClick={() => {
            (e("home"),
              window.scrollTo({
                top: 0,
                behavior: "instant",
              }));
          }}
          aria-label="Volver a Inicio"
          className="documents-back"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M19 12H5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path
              d="M12 19L5 12L12 5"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <h1>Turnos</h1>
      </header>
      <section className="turnos-card" aria-labelledby="turnos-empty-title">
        <div className="turnos-illustration" aria-hidden="true">
          <img src="/icons/serv-turnos.webp" alt="" />
          <svg className="turnos-check" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="13.5" fill="white" stroke="#32b970" strokeWidth="3.5" />
            <path
              d="m9 16 5 5 9-11"
              stroke="#32b970"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2 id="turnos-empty-title">No tenés turnos programados.</h2>
        <a
          className="turnos-book"
          href="https://www.argentina.gob.ar/turnos"
          target="_blank"
          rel="noopener noreferrer"
        >
          Sacar turno
        </a>
      </section>
      <BottomNav activeTab="home" />
    </div>
  );
}
export function EditDataHint({ className: e = "" }) {
  let { setView: t } = useSession();
  return (
    <aside className={`document-edit-hint ${e}`} aria-label="Dónde editar los datos del documento">
      <div>
        <p className="document-edit-hint-title">¿Querés editar tus datos?</p>
        <p className="document-edit-hint-copy">
          {"Entrá en "}
          <strong>Salud</strong>
          {" y tocá "}
          <strong>Ver vacunas</strong>
          {" para abrir el editor."}
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          (t("salud"),
            window.scrollTo({
              top: 0,
              behavior: "instant",
            }));
        }}
      >
        Ir a Salud
      </button>
    </aside>
  );
}
