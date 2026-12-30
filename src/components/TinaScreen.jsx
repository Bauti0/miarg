"use client";

import React from "react";
import { FONT_STACK } from "../lib/format";
import { Smartphone, Download, FileText, MessageCircle } from "lucide-react";
import { useSession } from "../lib/store";

export function TinaScreen({ isAppInstalled: e, canInstall: t, onInstall: i }) {
  let { setView: o, user: x, setUser: h, setError: S } = useSession(),
    [g, m] = (0, React.useState)(false),
    [v, w] = (0, React.useState)(null),
    [k, _] = (0, React.useState)(null);

  (0, React.useEffect)(() => {
    let e = useSession.getState().user;
    if (!e?.id) return;
    let t = new AbortController();
    return (
      fetch(`/api/user/${encodeURIComponent(e.id)}`, {
        cache: "no-store",
        signal: t.signal,
      })
        .then(async (i) => {
          if (!i.ok) return;
          let n = await i.json();
          t.signal.aborted || n.user?.id !== e.id || useSession.getState().user !== e || h(n.user);
        })
        .catch(() => {}),
      () => t.abort()
    );
  }, [x?.id, h]);

  let A = async () => {
    if (!x?.id) return;
    (m(true), S(null), w(null), k(null));
    try {
      const res = await fetch("/api/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: x.id }),
      });
      const t = await res.json();
      if (!res.ok) return void k(t.error || "No se pudo activar el documento");
      let i = useSession.getState().user;
      if (i?.id !== x.id) return;
      (h({ ...i, isActive: true, activatedAt: t.activatedAt ?? null }),
        w("Documento activado gratis"),
        setTimeout(() => w(null), 5e3));
    } catch {
      k("Error de conexión");
    } finally {
      m(false);
    }
  };

  return (
    <div className="app-screen" style={{ backgroundColor: "#f0f0f0" }}>
      <div style={{ padding: "16px", maxWidth: "550px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
            background: "#eef0ff",
            border: "1px solid #d7d4ff",
            borderRadius: "14px",
            padding: "14px",
            marginBottom: "16px",
          }}
        >
          <Smartphone size={21} color="#362FC1" aria-hidden="true" style={{ flexShrink: 0, marginTop: "2px" }} />
          <div style={{ flex: 1 }}>
            <p
              style={{
                margin: "0 0 4px",
                fontSize: "14px",
                fontWeight: 700,
                color: "#292477",
                fontFamily: FONT_STACK,
              }}
            >
              {e ? "Mi Argentina ya está instalada" : "Agregá Mi Argentina a tu pantalla de inicio"}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: "13px",
                lineHeight: 1.45,
                color: "#555",
                fontFamily: FONT_STACK,
              }}
            >
              Consultá cómo abrirla desde el celular como una app.
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginTop: "10px",
              }}
            >
              {t && !e && (
                <button
                  onClick={() => i()}
                  style={{
                    minHeight: "42px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "8px 12px",
                    border: "none",
                    borderRadius: "8px",
                    background: "#362FC1",
                    color: "#fff",
                    fontSize: "13px",
                    fontWeight: 600,
                    fontFamily: FONT_STACK,
                    cursor: "pointer",
                  }}
                >
                  <Download size={16} aria-hidden="true" />
                  {" Instalar app"}
                </button>
              )}
              <button
                onClick={() => o("install-guide")}
                style={{
                  minHeight: "42px",
                  padding: "8px 12px",
                  border: "1px solid #362FC1",
                  borderRadius: "8px",
                  background: "#fff",
                  color: "#362FC1",
                  fontSize: "13px",
                  fontWeight: 600,
                  fontFamily: FONT_STACK,
                  cursor: "pointer",
                }}
              >
                Ver instrucciones
              </button>
            </div>
          </div>
        </div>
        {x && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "12px",
              background: "#eef0ff",
              border: "1px solid #d7d4ff",
              borderRadius: "14px",
              padding: "14px",
              marginBottom: "16px",
            }}
          >
            <FileText size={21} color="#362FC1" style={{ flexShrink: 0, marginTop: "2px" }} />
            <div style={{ flex: 1 }}>
              <p
                style={{
                  margin: "0 0 4px",
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#292477",
                  fontFamily: FONT_STACK,
                }}
              >
                ¿Necesitás modificar los datos de tu documento?
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  lineHeight: 1.45,
                  color: "#555",
                  fontFamily: FONT_STACK,
                }}
              >
                Desde Inicio, entrá en «Salud» y tocá «Ver vacunas» para abrir el editor de datos.
              </p>
              <button
                onClick={() => {
                  (o("salud"), window.scrollTo({ top: 0, behavior: "instant" }));
                }}
                style={{
                  marginTop: "10px",
                  padding: "8px 12px",
                  border: "none",
                  borderRadius: "8px",
                  background: "#362FC1",
                  color: "#fff",
                  fontSize: "13px",
                  fontWeight: 600,
                  fontFamily: FONT_STACK,
                  cursor: "pointer",
                }}
              >
                Ir a Salud
              </button>
            </div>
          </div>
        )}
        {x && (
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "24px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              marginBottom: "16px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                marginBottom: "8px",
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "#212121",
                  fontFamily: FONT_STACK,
                }}
              >
                Tu documento está activo
              </h2>
            </div>
            <p
              style={{
                margin: "4px 0 0",
                fontSize: "14px",
                color: "#757575",
                fontFamily: FONT_STACK,
              }}
            >
              Podés usar tu DNI digital sin restricciones.
            </p>
            <button
              onClick={A}
              disabled={g}
              style={{
                width: "100%",
                padding: "14px",
                marginTop: "16px",
                background: g ? "#362FC180" : "#362FC1",
                color: "#fff",
                border: "none",
                borderRadius: "12px",
                fontSize: "15px",
                fontWeight: 600,
                cursor: g ? "not-allowed" : "pointer",
                fontFamily: FONT_STACK,
              }}
            >
              {g ? "Actualizando..." : "Usar documento"}
            </button>
          </div>
        )}
        {x || (
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "24px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              marginBottom: "16px",
              textAlign: "center",
            }}
          >
            <p
              style={{
                margin: "0 0 12px",
                fontSize: "14px",
                color: "#757575",
                fontFamily: FONT_STACK,
              }}
            >
              Iniciá sesión para comenzar
            </p>
            <button
              onClick={() => o("login")}
              style={{
                padding: "12px 30px",
                background: "#362FC1",
                color: "#fff",
                border: "none",
                borderRadius: "12px",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: FONT_STACK,
              }}
            >
              Iniciar sesión
            </button>
          </div>
        )}
        {v && (
          <div
            style={{
              background: "#e8f5e9",
              borderRadius: "12px",
              padding: "12px 16px",
              marginBottom: "16px",
              border: "1px solid #a5d6a7",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "14px",
                color: "#2e7d32",
                fontFamily: FONT_STACK,
                textAlign: "center",
              }}
            >
              {v}
            </p>
          </div>
        )}
        {k && (
          <div
            style={{
              background: "#ffebee",
              borderRadius: "12px",
              padding: "12px 16px",
              marginBottom: "16px",
              border: "1px solid #ef9a9a",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "14px",
                color: "#c62828",
                fontFamily: FONT_STACK,
                textAlign: "center",
              }}
            >
              {k}
            </p>
          </div>
        )}
        {x && (
          <button
            onClick={() => o("register")}
            style={{
              width: "100%",
              padding: "14px",
              background: "#362FC1",
              color: "#fff",
              border: "none",
              borderRadius: "12px",
              fontSize: "15px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: FONT_STACK,
              boxShadow: "0 4px 12px rgba(54, 47, 193, 0.3)",
              marginTop: x ? "16px" : "0",
            }}
          >
            {x ? "Crear cuenta nueva" : "Registrarse"}
          </button>
        )}
        {(() => {
          let isStandalone = navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches === true;
          if (isStandalone) {
            return (
              <button
                onClick={() => {
                  window.location.href = "https://wa.me/5492616407475";
                }}
                className="tina-support-link"
                aria-label="Soporte por WhatsApp"
                style={{
                  width: "100%",
                  minHeight: "48px",
                  marginTop: "12px",
                  padding: "14px",
                  borderRadius: "12px",
                  background: "#167744",
                  color: "#fff",
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  fontSize: "15px",
                  fontWeight: 600,
                  fontFamily: FONT_STACK,
                  cursor: "pointer",
                }}
              >
                <MessageCircle size={20} aria-hidden="true" />
                Soporte
              </button>
            );
          }
          return (
            <a
              href="https://wa.me/5492616407475"
              target="_blank"
              rel="noopener noreferrer"
              className="tina-support-link"
              aria-label="Soporte por WhatsApp (se abre en otra pestaña)"
              style={{
                width: "100%",
                minHeight: "48px",
                marginTop: "12px",
                padding: "14px",
                borderRadius: "12px",
                background: "#167744",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                fontSize: "15px",
                fontWeight: 600,
                fontFamily: FONT_STACK,
                textDecoration: "none",
              }}
            >
              <MessageCircle size={20} aria-hidden="true" />
              Soporte
            </a>
          );
        })()}
      </div>
    </div>
  );
}
