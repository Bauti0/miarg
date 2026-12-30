"use client";

import React from "react";
import { FONT_STACK } from "../lib/format";
import { FileText, Smartphone, Download, Share } from "lucide-react";
import { createPortal } from "react-dom";
import { useSession } from "../lib/store";

export function InstallGuideScreen({ isInstalled: e, canInstall: t, onInstall: i }) {
  let { setView: o } = useSession(),
    [r, a] = (0, React.useState)("other"),
    [s, l] = (0, React.useState)(false),
    [d, c] = (0, React.useState)(false);
  (0, React.useEffect)(() => {
    let e, t;
    a(
      ((e = navigator.userAgent.toLowerCase()),
      (t = "MacIntel" === navigator.platform && navigator.maxTouchPoints > 1),
      /iphone|ipad|ipod/.test(e) || t ? "ios" : /android/.test(e) ? "android" : "other"),
    );
  }, []);
  let h = async () => {
    l(true);
    try {
      let e = await i();
      c(!e);
    } finally {
      l(false);
    }
  };
  return "ios" === r ? (
    createPortal(
      <main
        className="iphone-install-sequence"
        aria-label="Instrucciones para instalar Mi Argentina en iPhone"
      >
        <div className="iphone-install-sequence-pages">
          {[
            {
              src: "/ED3BDA60-9ABC-4006-BC51-22B8104493A7.png",
              alt: "Paso 1 de 3: abrí la página y tocá el menú del navegador",
            },
            {
              src: "/D968F5F1-D79A-4F50-B003-2C9F278120F8.png",
              alt: "Paso 2 de 3: tocá Compartir en el menú de Safari",
            },
            {
              src: "/93E13D5E-608C-4469-B7EF-B9E7982FD473.png",
              alt: "Paso 3 de 3: elegí Agregar a Inicio en el menú Compartir",
            },
          ].map((e, t) => (
            <figure key={e.src} className="iphone-install-step">
              <img
                src={e.src}
                alt={e.alt}
                loading={0 === t ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
              />
            </figure>
          ))}
          {/* El video tutorial original no estaba incluido en el bundle estático. */}
          <div className="iphone-install-finish">
            <button type="button" onClick={() => o("home")}>
              Listo, ir a Inicio
            </button>
          </div>
        </div>
        <button
          type="button"
          className="iphone-install-exit-hitarea"
          aria-label="Cerrar instrucciones y volver a Inicio"
          onClick={() => o("home")}
        />
      </main>,
      document.body,
    )
  ) : (
    <div
      style={{
        background: "#f0f0f0",
        minHeight: "100vh",
        paddingBottom: "24px",
      }}
    >
      <header
        style={{
          background: "#362FC1",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "55px 16px 16px",
        }}
      >
        <button
          onClick={() => o("home")}
          aria-label="Cerrar y continuar a Inicio"
          style={{
            minWidth: "44px",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            background: "none",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            padding: 0,
          }}
        >
          <FileText size={24} />
        </button>
        <span
          style={{
            color: "#fff",
            fontSize: "17px",
            fontWeight: 600,
            fontFamily: FONT_STACK,
          }}
        >
          Agregar como app
        </span>
        <div
          style={{
            width: "44px",
          }}
        />
      </header>
      <main
        style={{
          padding: "20px 16px",
          maxWidth: "550px",
          margin: "0 auto",
        }}
      >
        <section
          style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "22px 18px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              width: "54px",
              height: "54px",
              borderRadius: "16px",
              background: "#eeedff",
              color: "#362FC1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "14px",
            }}
          >
            <Smartphone size={28} aria-hidden="true" />
          </div>
          <h1
            style={{
              margin: "0 0 8px",
              fontSize: "21px",
              lineHeight: 1.25,
              fontWeight: 700,
              color: "#212121",
              fontFamily: FONT_STACK,
            }}
          >
            Tené Mi Argentina a mano
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: "14px",
              lineHeight: 1.55,
              color: "#5f6368",
              fontFamily: FONT_STACK,
            }}
          >
            Agregala a la pantalla de inicio para abrirla desde un ícono, como una app.
          </p>
          {e && (
            <div
              role="status"
              style={{
                marginTop: "14px",
                background: "#e8f5e9",
                border: "1px solid #a5d6a7",
                borderRadius: "10px",
                padding: "11px 12px",
                color: "#256b2b",
                fontSize: "13px",
                lineHeight: 1.45,
                fontFamily: FONT_STACK,
              }}
            >
              Este dispositivo ya está usando Mi Argentina como app.
            </div>
          )}
        </section>
        {("android" === r || "other" === r) && (
          <section
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "20px 18px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              marginBottom: "16px",
            }}
          >
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: "17px",
                fontWeight: 700,
                color: "#212121",
                fontFamily: FONT_STACK,
              }}
            >
              Android
            </h2>
            <p
              style={{
                margin: "0 0 14px",
                fontSize: "13px",
                lineHeight: 1.5,
                color: "#5f6368",
                fontFamily: FONT_STACK,
              }}
            >
              Podés instalarla con el aviso del navegador o desde el menú de Chrome.
            </p>
            {t && (
              <button
                onClick={h}
                disabled={s}
                style={{
                  width: "100%",
                  minHeight: "48px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "8px",
                  border: "none",
                  borderRadius: "10px",
                  background: s ? "#7772d5" : "#362FC1",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 600,
                  fontFamily: FONT_STACK,
                  cursor: s ? "wait" : "pointer",
                  marginBottom: "14px",
                }}
              >
                <Download size={18} aria-hidden="true" />
                {s ? "Abriendo instalación…" : "Instalar app"}
              </button>
            )}
            {d && (
              <p
                role="status"
                style={{
                  margin: "0 0 12px",
                  fontSize: "13px",
                  lineHeight: 1.45,
                  color: "#5f6368",
                  fontFamily: FONT_STACK,
                }}
              >
                No pasa nada; también podés agregarla desde el menú de Chrome.
              </p>
            )}
            <div className="android-install-illustration-frame">
              <img
                className="android-install-illustration"
                src="/android_intalation.03a31dbfca7c029f06bb.webp"
                alt="Menú de Chrome para Android con la opción Agregar a la pantalla principal señalada"
                loading="lazy"
                decoding="async"
              />
            </div>
            <ol
              style={{
                margin: 0,
                paddingLeft: "22px",
                display: "grid",
                gap: "8px",
                fontSize: "13px",
                lineHeight: 1.5,
                color: "#424242",
                fontFamily: FONT_STACK,
              }}
            >
              <li>En Chrome, tocá el menú ⋮ de la esquina superior.</li>
              <li>Elegí «Instalar app» o «Agregar a pantalla de inicio».</li>
              <li>Confirmá con «Instalar» o «Agregar».</li>
            </ol>
          </section>
        )}
        {("ios" === r || "other" === r) && (
          <section
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "20px 18px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              marginBottom: "16px",
            }}
          >
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: "17px",
                fontWeight: 700,
                color: "#212121",
                fontFamily: FONT_STACK,
              }}
            >
              iPhone
            </h2>
            <p
              style={{
                margin: "0 0 14px",
                fontSize: "13px",
                lineHeight: 1.5,
                color: "#5f6368",
                fontFamily: FONT_STACK,
              }}
            >
              En iPhone, agregala manualmente desde Safari:
            </p>
            <ol
              style={{
                margin: 0,
                paddingLeft: "22px",
                display: "grid",
                gap: "8px",
                fontSize: "13px",
                lineHeight: 1.5,
                color: "#424242",
                fontFamily: FONT_STACK,
              }}
            >
              <li>Abrí esta página en Safari.</li>
              <li
                style={{
                  paddingLeft: "2px",
                }}
              >
                {"Tocá Compartir "}
                <Share
                  size={15}
                  aria-hidden="true"
                  style={{
                    verticalAlign: "middle",
                  }}
                />
                .
              </li>
              <li>Deslizá las acciones y elegí «Agregar a pantalla de inicio».</li>
              <li>Si aparece «Abrir como app web», activalo y tocá «Agregar».</li>
            </ol>
            <p
              style={{
                margin: "12px 0 0",
                fontSize: "12px",
                lineHeight: 1.45,
                color: "#777",
                fontFamily: FONT_STACK,
              }}
            >
              Si no ves esa opción, bajá hasta «Editar acciones» y agregala a la lista.
            </p>
          </section>
        )}
        <button
          onClick={() => o("home")}
          style={{
            width: "100%",
            minHeight: "48px",
            border: "1px solid #362FC1",
            borderRadius: "10px",
            background: "#fff",
            color: "#362FC1",
            fontSize: "14px",
            fontWeight: 600,
            fontFamily: FONT_STACK,
            cursor: "pointer",
          }}
        >
          Listo, ir a Inicio
        </button>
      </main>
    </div>
  );
}
