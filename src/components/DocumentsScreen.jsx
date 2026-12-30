"use client";

import QRCode from "qrcode";
import React from "react";
import { Bell, ArrowLeft, RefreshCw, Camera } from "lucide-react";
import { BottomNav } from "./HomeScreen";
import { EditDataHint } from "./HomeScreen";
import { FONT_STACK } from "../lib/format";
import { formatDniDate } from "../lib/format";
import { formatDniExpiry } from "../lib/format";
import { formatDniNumber } from "../lib/format";
import { useSession } from "../lib/store";

export function DocumentsScreen() {
  let { user: e, setView: t, setUser: i } = useSession(),
    [o, r] = (0, React.useState)(true),
    a = e?.dni,
    s = e?.isActive ?? false;
  return (
    (0, React.useEffect)(() => {
      e?.id &&
        fetch(`/api/user/${e.id}`)
          .then((e) => {
            e.ok &&
              e.json().then((e) => {
                e.user && i(e.user);
              });
          })
          .catch(() => {});
    }, []),
    (
      <div className="documents-view app-screen">
        <header className="documents-header">
          <button onClick={() => t("home")} aria-label="Volver a Inicio" className="documents-back">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M19 12H5"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 19L5 12L12 5"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <h1>Documentos</h1>
        </header>
        <div className="documents-content">
          {!s && (
            <div
              style={{
                background: "#fff3e0",
                borderRadius: "10px",
                padding: "14px 16px",
                marginBottom: "12px",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                border: "1px solid #ffcc80",
              }}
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
                  Cuenta sin tokens disponibles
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
                  Necesitás tokens para ver tu DNI digital. Conseguilos en la sección Tina.
                </p>
              </div>
            </div>
          )}
          {!s && <EditDataHint className="documents-edit-hint" />}
          <div className="documents-card">
            <button
              onClick={() => (a ? r(!o) : null)}
              className="documents-summary"
              aria-expanded={o}
              aria-controls="documents-dni-details"
            >
              <div className="documents-dni-icon">
                <img src="/icons/dni-icon.webp" alt="DNI" />
              </div>
              <div className="documents-summary-divider" aria-hidden="true" />
              <span className="documents-summary-title">
                Documento Nacional de Identidad
                <br />
                (DNI)
              </span>
              {a && (
                <svg className="documents-chevron" width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d={o ? "M18 15L12 9L6 15" : "M6 9L12 15L18 9"}
                    stroke="#555"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
            {o && (
              <div id="documents-dni-details">
                <div className="documents-access">
                  {s ? (
                    <button
                      onClick={() => a && t("dni-viewer")}
                      className="documents-action documents-action-primary"
                    >
                      Ver DNI Digital
                    </button>
                  ) : (
                    <div
                      style={{
                        background: "#fff3e0",
                        borderRadius: "10px",
                        padding: "14px 16px",
                        marginBottom: "24px",
                        border: "1px solid #ffcc80",
                      }}
                    >
                      <p
                        style={{
                          margin: 0,
                          fontSize: "14px",
                          fontWeight: 600,
                          color: "#e65100",
                          fontFamily: FONT_STACK,
                        }}
                      >
                        Sin tokens disponibles
                      </p>
                      <p
                        style={{
                          margin: "4px 0 0",
                          fontSize: "12px",
                          color: "#bf360c",
                          fontFamily: FONT_STACK,
                          lineHeight: 1.4,
                        }}
                      >
                        Necesitás tokens para ver tu DNI digital. Conseguilos en la sección Tina.
                      </p>
                    </div>
                  )}
                  <div className="documents-provider">
                    {"Datos suministrados por "}
                    <span>RENAPER</span>
                  </div>
                </div>
                <div className="documents-request">
                  <p>
                    Recordá que podés solicitar el DNI para vos y tus hijos y tenerlos disponibles en la App.
                  </p>
                  <button className="documents-action documents-action-outline">Solicitar DNI Digital</button>
                </div>
              </div>
            )}
            <button className="documents-device-help">
              <span className="documents-help-icon">
                <img src="/icons/help-dispositivo.webp" alt="Ayuda" />
              </span>
              <span>Cambié o voy a cambiar de dispositivo</span>
            </button>
          </div>
        </div>
        <BottomNav activeTab="home" />
      </div>
    )
  );
}
export function DniViewerScreen() {
  let { user: e, setView: t } = useSession(),
    i = e?.dni,
    [o, r] = (0, React.useState)(true),
    [a, s] = (0, React.useState)(false),
    [l, d] = (0, React.useState)(false),
    [c, x] = (0, React.useState)(null),
    [h, u] = (0, React.useState)(() => Date.now()),
    [f, g] = (0, React.useState)({
      fotoUrl: null,
      firmaUrl: null,
    });
  ((0, React.useEffect)(() => {
    if (!e?.isActive || !e.activatedAt) return;
    let t = () => u(Date.now());
    t();
    let i = setInterval(t, 1e3);
    return (
      window.addEventListener("focus", t),
      document.addEventListener("visibilitychange", t),
      () => {
        (clearInterval(i),
          window.removeEventListener("focus", t),
          document.removeEventListener("visibilitychange", t));
      }
    );
  }, [e?.isActive, e?.activatedAt]),
    (0, React.useEffect)(() => {
      let t;
      if (!e?.id || !e.isActive) return;
      let i = false,
        n = async () => {
          try {
            let o = await fetch(`/api/dni/${e.id}/assets`, {
              cache: "no-store",
            });
            if (!o.ok) throw Error("No se pudieron cargar las imágenes del DNI");
            let r = await o.json();
            (i ||
              g({
                fotoUrl: r.fotoUrl || null,
                firmaUrl: r.firmaUrl || null,
              }),
              r.refreshAfterMs &&
                !t &&
                ((t = setInterval(() => {
                  n();
                }, r.refreshAfterMs)),
                window.addEventListener("focus", n)));
          } catch (e) {
            i || console.error("Error al cargar imágenes del DNI:", e);
          }
        };
      return (
        n(),
        () => {
          ((i = true), t && clearInterval(t), window.removeEventListener("focus", n));
        }
      );
    }, [e?.id, e?.isActive]),
    (0, React.useEffect)(() => {
      if (!l) return;
      let e = false;
      return (
        (!sharedQrDataUrl &&
          (sharedQrDataUrl = QRCode.toDataURL(window.location.origin, {
            errorCorrectionLevel: "H",
            version: 9,
            margin: 1,
            width: 600,
            color: {
              dark: "#000000",
              light: "#FFFFFF",
            },
          })),
        sharedQrDataUrl)
          .then((t) => {
            e || x(t);
          })
          .catch((t) => {
            e || console.error("No se pudo generar el QR compartido:", t);
          }),
        () => {
          e = true;
        }
      );
    }, [l]));
  let m = "Arial, sans-serif",
    y = (0, React.useCallback)(() => {
      (s(true),
        setTimeout(() => {
          (r((e) => !e), s(false));
        }, 200));
    }, []),
    v = (0, React.useRef)(0),
    w = (0, React.useMemo)(() => new Date().toLocaleString("es").replace(",", "") + " hs", []);
  if (!i)
    return (
      <div
        style={{
          padding: 40,
          textAlign: "center",
          fontFamily: FONT_STACK,
        }}
      >
        No hay datos de DNI
      </div>
    );
  if (!e?.isActive || (e.activatedAt && h >= new Date(e.activatedAt).getTime() + 864e5))
    return (
      <div
        style={{
          backgroundColor: "#f0f0f0",
          minHeight: "100vh",
        }}
      >
        <header
          style={{
            background: "#362FC1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "55px 16px 16px",
          }}
        >
          <span
            style={{
              color: "#fff",
              fontSize: "18px",
              fontWeight: 700,
              fontFamily: FONT_STACK,
            }}
          >
            DNI Digital
          </span>
        </header>
        <div
          style={{
            padding: "32px 20px",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "350px",
              background: "#fff",
              borderRadius: "16px",
              padding: "24px",
              textAlign: "center",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            }}
          >
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "50%",
                margin: "0 auto 14px",
                background: "#fff3e0",
                color: "#e65100",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Bell size={24} />
            </div>
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: "18px",
                color: "#212121",
                fontFamily: FONT_STACK,
              }}
            >
              El acceso a tu DNI venció
            </h2>
            <p
              style={{
                margin: "0 0 20px",
                fontSize: "14px",
                lineHeight: 1.5,
                color: "#666",
                fontFamily: FONT_STACK,
              }}
            >
              Tu token cumplió las 24 horas. Podés activar otro desde la sección Tina.
            </p>
            <button
              onClick={() => t("tina")}
              style={{
                width: "100%",
                border: "none",
                borderRadius: "10px",
                background: "#362FC1",
                color: "#fff",
                padding: "13px 16px",
                fontSize: "15px",
                fontWeight: 600,
                fontFamily: FONT_STACK,
                cursor: "pointer",
              }}
            >
              Ir a Tina
            </button>
          </div>
        </div>
      </div>
    );
  let k = `${i.apellido} ${i.nombre}`
    .split(" ")
    .map((e) => e.charAt(0).toUpperCase() + e.slice(1).toLowerCase())
    .join(" ");
  return (
    <div
      className="app-screen"
      style={{
        backgroundColor: "#f0f0f0",
      }}
    >
      <header
        style={{
          background: "#362FC1",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "55px 16px 16px",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <button
          onClick={() => t("documentos")}
          style={{
            background: "none",
            border: 0,
            cursor: "pointer",
            padding: 0,
          }}
        >
          <ArrowLeft size={24} color="#fff" />
        </button>
        <span
          style={{
            color: "#fff",
            fontSize: "18px",
            fontWeight: 700,
            fontFamily: FONT_STACK,
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          DNI Digital
        </span>
        <button
          onClick={() => window.location.reload()}
          style={{
            background: "none",
            border: 0,
            cursor: "pointer",
            padding: 0,
          }}
        >
          <RefreshCw size={22} color="#fff" />
        </button>
      </header>
      <div
        className="DNI_contentContainer"
        style={{
          padding: "20px",
        }}
      >
        <div
          style={{
            backgroundColor: "#fff",
            borderRadius: "15px",
            boxShadow: "0 10px 20px -14px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "17px 17px 6px",
            }}
          >
            <span
              style={{
                fontSize: "15px",
                fontWeight: 700,
                marginBottom: "10px",
              }}
            >
              {k}
            </span>
            <div
              onTouchStart={(e) => {
                v.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                Math.abs(e.changedTouches[0].clientX - v.current) > 50 && y();
              }}
              onClick={y}
              style={{
                cursor: "pointer",
                perspective: "1000px",
              }}
            >
              <div
                style={{
                  transition: "transform 0.4s ease, opacity 0.2s ease",
                  transform: a ? "rotateY(90deg) scale(0.95)" : "rotateY(0) scale(1)",
                  opacity: +!a,
                }}
              >
                {o ? (
                  <div
                    className="DNI_content1"
                    style={{
                      alignItems: "center",
                      display: "flex",
                      flexDirection: "column",
                      transformStyle: "preserve-3d",
                      width: "100%",
                    }}
                  >
                    <div
                      className="DNI_imgs"
                      style={{
                        aspectRatio: "1318 / 833",
                        position: "relative",
                        width: "100%",
                        backfaceVisibility: "hidden",
                        transform: "translateZ(0)",
                        zIndex: 2,
                      }}
                    >
                      <img
                        className="DNI_IMG"
                        src="/arg_front_new_bg.webp"
                        alt="dni_img"
                        style={{
                          objectFit: "contain",
                          width: "100%",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "7.46%",
                          bottom: "26.22%",
                          width: "21.62%",
                          height: "43.19%",
                        }}
                      >
                        {f.fotoUrl ? (
                          <img
                            alt="DNI_photoUrl"
                            src={f.fotoUrl}
                            style={{
                              height: "100%",
                              objectFit: "cover",
                              width: "100%",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "100%",
                              height: "100%",
                              background: "#d0dde6",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Camera size={20} color="#8aa5b8" />
                          </div>
                        )}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "14.3%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "8px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Apellido / Surname
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "20%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "11px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {i.apellido.toUpperCase()}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "26.45%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "8px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Nombre / Name
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "31.16%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "11px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {i.nombre.toUpperCase()}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "37.7%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "10px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Sexo / Sex
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "43.72%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "11px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {(i.sexo || "M").toUpperCase()}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "37.7%",
                          left: "47.35%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "10px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Nacionalidad / Nacionality
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "43.72%",
                          left: "47.3%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "11px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        ARGENTINA
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "37.7%",
                          left: "85.78%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "10px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Ejemplar
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "43.72%",
                          left: "83.78%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "10px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {i.ejemplar || "A"}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "49.57%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "8px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Fecha de nacimiento/ Date of birth
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "54.28%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "12px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatDniDate(i.nacimiento)}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "60.13%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "8px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Fecha de emisión/ Date of issue
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "64%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "12px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatDniDate(i.fechaEmision)}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "69.69%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "8px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Fecha de vencimiento/ Date of expiry
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "73.4%",
                          left: "32.144%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "12px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatDniExpiry(i.fechaEmision)}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "66%",
                          left: "66.97%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "6px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        FIRMA IDENTIFICADO/SIGNATURE
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "51.08%",
                          left: "79.97%",
                          width: "14.4%",
                          height: "10%",
                        }}
                      >
                        <div
                          style={{
                            position: "absolute",
                            top: "-8%",
                            left: "-5%",
                            width: "110%",
                            height: "116%",
                            background: "#fff",
                            borderRadius: "2px",
                          }}
                        />
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "51.08%",
                          left: "78.97%",
                          width: "18%",
                          height: "10%",
                        }}
                      >
                        {f.firmaUrl ? (
                          <img
                            alt="DNI_signature"
                            src={f.firmaUrl}
                            style={{
                              position: "relative",
                              height: "100%",
                              objectFit: "contain",
                              width: "100%",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "100%",
                              height: "100%",
                            }}
                          />
                        )}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "79.61%",
                          left: "3.7%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "8px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Documento / Document
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "85.72%",
                          left: "4%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "15px",
                          fontWeight: 600,
                          lineHeight: 1.2,
                          letterSpacing: "-0.3px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatDniNumber(i.dniNumero)}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "82.25%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "7.5px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Tramite No / Of ident
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "88.67%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "8px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {i.tramiteNumero || "697876124"}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          top: "92.67%",
                          left: "32.14%",
                          color: "#000",
                          fontFamily: m,
                          fontSize: "8px",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        4052
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          left: "63.81%",
                          bottom: "-9.46%",
                          width: "33.84%",
                          height: "42.19%",
                          overflow: "hidden",
                        }}
                      >
                        <img
                          src="/barcode_relleno_final.webp"
                          alt="Código de barras"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                          }}
                        />
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          bottom: "2%",
                          left: "50%",
                          transform: "translateX(-50%)",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <div
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            backgroundColor: o ? "#a0c4e0" : "#1a3a5c",
                            transition: "background-color 0.3s ease",
                          }}
                        />
                        <div
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            backgroundColor: o ? "#1a3a5c" : "#a0c4e0",
                            transition: "background-color 0.3s ease",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className="DNI_back"
                    style={{
                      aspectRatio: "1320 / 833",
                      position: "relative",
                      width: "100%",
                      backfaceVisibility: "hidden",
                      zIndex: 1,
                    }}
                  >
                    <img
                      src="/dorso.webp"
                      alt="back dni"
                      style={{
                        objectFit: "contain",
                        width: "100%",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "5%",
                        left: "2%",
                        right: "2%",
                        color: "#000",
                        fontFamily: m,
                        fontSize: "11px",
                        lineHeight: 1.2,
                      }}
                    >
                      <div
                        style={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        <span>{"DOMICILIO: "}</span>
                        <span>{(i.domicilio || "-").toUpperCase()}</span>
                      </div>
                      <div
                        style={{
                          marginTop: "3px",
                        }}
                      >
                        <span>{"LUGAR DE NACIMIENTO: "}</span>
                        <span>ARGENTINA</span>
                      </div>
                    </div>
                    <div
                      style={{
                        position: "absolute",
                        bottom: "2%",
                        left: "50%",
                        transform: "translateX(-50%)",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <div
                        style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          backgroundColor: o ? "#a0c4e0" : "#1a3a5c",
                          transition: "background-color 0.3s ease",
                        }}
                      />
                      <div
                        style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          backgroundColor: o ? "#1a3a5c" : "#a0c4e0",
                          transition: "background-color 0.3s ease",
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <span
            className="DNI_lastAct"
            style={{
              display: "block",
              fontSize: "13px",
              fontWeight: 400,
              color: "#757575",
              marginBottom: "10px",
              marginTop: "10px",
              textAlign: "center",
              fontFamily: FONT_STACK,
            }}
          >
            {"Última actualización: "}
            {w}
          </span>
          <div
            style={{
              borderTop: "1px solid #aeaeae",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              className="DNI_contentBtnContainer"
              style={{
                borderBottom: "1px solid #aeaeae",
                display: "flex",
              }}
            >
              <div
                className="DNI_contentBtn"
                style={{
                  alignItems: "center",
                  display: "flex",
                  gap: "12px",
                  padding: "14px 16px",
                  position: "relative",
                  width: "100%",
                  borderRight: "1px solid #aeaeae",
                }}
              >
                <img
                  src="/icons/logo-ojo.webp"
                  alt="Ver"
                  style={{
                    width: "24px",
                    height: "24px",
                    objectFit: "contain",
                  }}
                />
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 400,
                    fontFamily: FONT_STACK,
                    color: "#212121",
                  }}
                >
                  Ver detalle
                </span>
              </div>
              <div
                className="DNI_contentBtn"
                style={{
                  alignItems: "center",
                  display: "flex",
                  gap: "12px",
                  padding: "14px 16px",
                  position: "relative",
                  width: "100%",
                }}
              >
                <img
                  src="/icons/logo-X.webp"
                  alt="Desactivar"
                  style={{
                    width: "17px",
                    height: "24px",
                    objectFit: "contain",
                  }}
                />
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 400,
                    fontFamily: FONT_STACK,
                    color: "#212121",
                  }}
                >
                  Desactivar DNI
                </span>
              </div>
            </div>
            <div
              className="DNI_contentBtnContainer"
              style={{
                display: "flex",
              }}
            >
              <div
                className="DNI_contentBtn"
                onClick={(e) => {
                  (e.stopPropagation(), d((e) => !e));
                }}
                style={{
                  alignItems: "center",
                  display: "flex",
                  gap: "12px",
                  padding: "14px 16px",
                  position: "relative",
                  width: "100%",
                  cursor: "pointer",
                }}
              >
                <img
                  src="/icons/logo-QR.webp"
                  alt="QR"
                  style={{
                    width: "22px",
                    height: "22px",
                    objectFit: "contain",
                  }}
                />
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 400,
                    fontFamily: FONT_STACK,
                    color: "#212121",
                  }}
                >
                  Verifica código QR
                </span>
                <div
                  style={{
                    margin: "0 10px -5px auto",
                  }}
                >
                  <svg width="15px" viewBox="0 0 25.93 25.93" fill="#565656">
                    <path d="M25.397,4.554h-2.042l-9.974,12.644c-0.101,0.124-0.256,0.197-0.416,0.197c-0.164,0-0.315-0.073-0.419-0.197L2.575,4.554H0.532c-0.206,0-0.392,0.115-0.479,0.299c-0.09,0.184-0.064,0.403,0.06,0.561l12.435,15.762c0.104,0.125,0.255,0.2,0.419,0.2c0.16,0,0.315-0.075,0.416-0.2L25.816,5.413c0.128-0.157,0.148-0.377,0.058-0.561C25.789,4.669,25.601,4.554,25.397,4.554z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          {l && (
            <div
              style={{
                padding: "24px 20px 28px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "12px",
              }}
            >
              {c ? (
                <img
                  src={c}
                  alt="Código QR para abrir Mi Argentina"
                  style={{
                    width: "100%",
                    maxWidth: "320px",
                    aspectRatio: "1",
                    objectFit: "contain",
                    imageRendering: "pixelated",
                    display: "block",
                  }}
                />
              ) : (
                <div
                  role="status"
                  style={{
                    width: "100%",
                    maxWidth: "320px",
                    aspectRatio: "1",
                    display: "grid",
                    placeItems: "center",
                    color: "#666",
                    fontSize: "13px",
                    fontFamily: FONT_STACK,
                  }}
                >
                  Generando código QR…
                </div>
              )}
              <p
                style={{
                  color: "#666",
                  fontSize: "13px",
                  fontFamily: FONT_STACK,
                  textAlign: "center",
                  margin: 0,
                }}
              >
                Escaneá este código para abrir Mi Argentina
              </p>
            </div>
          )}
        </div>
      </div>
      <BottomNav activeTab="home" />
    </div>
  );
}
export let sharedQrDataUrl = null;
