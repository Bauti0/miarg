"use client";

import React from "react";
import { Camera } from "lucide-react";
import { FONT_STACK } from "../lib/format";
import { formatDniDate } from "../lib/format";
import { formatDniExpiry } from "../lib/format";
import { formatDniNumber } from "../lib/format";

export function DniCard({
  nombre: e,
  apellido: t,
  dniNumero: i,
  sexo: o,
  nacimiento: r,
  fechaEmision: a,
  foto: s,
  firma: l,
  tramiteNumero: d,
  domicilio: c,
}) {
  let x = "Arial, sans-serif",
    [h, u] = (0, React.useState)(true),
    [f, g] = (0, React.useState)(false),
    m = () => {
      (g(true),
        setTimeout(() => {
          (u((e) => !e), g(false));
        }, 200));
    },
    y = (0, React.useRef)(0);
  return (
    <div
      onTouchStart={(e) => {
        y.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        Math.abs(e.changedTouches[0].clientX - y.current) > 50 && m();
      }}
      onClick={m}
      style={{
        cursor: "pointer",
        perspective: "1000px",
        marginBottom: "8px",
      }}
    >
      <div
        style={{
          transition: "transform 0.4s ease, opacity 0.2s ease",
          transform: f ? "rotateY(90deg) scale(0.95)" : "rotateY(0) scale(1)",
          opacity: +!f,
        }}
      >
        {h && (
          <div
            className="DNI_imgs"
            style={{
              aspectRatio: "1318 / 833",
              position: "relative",
              width: "100%",
              backfaceVisibility: "hidden",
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
              {s ? (
                <img
                  alt="DNI_photoUrl"
                  src={s}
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
                fontFamily: x,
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
                fontFamily: x,
                fontSize: "11px",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {t.toUpperCase()}
            </div>
            <div
              style={{
                position: "absolute",
                top: "26.45%",
                left: "32.14%",
                color: "#000",
                fontFamily: x,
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
                fontFamily: x,
                fontSize: "11px",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {e.toUpperCase()}
            </div>
            <div
              style={{
                position: "absolute",
                top: "37.7%",
                left: "32.14%",
                color: "#000",
                fontFamily: x,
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
                fontFamily: x,
                fontSize: "11px",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {(o || "M").toUpperCase()}
            </div>
            <div
              style={{
                position: "absolute",
                top: "37.7%",
                left: "47.35%",
                color: "#000",
                fontFamily: x,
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
                fontFamily: x,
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
                fontFamily: x,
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
                fontFamily: x,
                fontSize: "10px",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              A
            </div>
            <div
              style={{
                position: "absolute",
                top: "49.57%",
                left: "32.14%",
                color: "#000",
                fontFamily: x,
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
                fontFamily: x,
                fontSize: "12px",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {formatDniDate(r) || "-"}
            </div>
            <div
              style={{
                position: "absolute",
                top: "60.13%",
                left: "32.14%",
                color: "#000",
                fontFamily: x,
                fontSize: "8px",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              Fecha de emision/ Date of issue
            </div>
            <div
              style={{
                position: "absolute",
                top: "64%",
                left: "32.14%",
                color: "#000",
                fontFamily: x,
                fontSize: "12px",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {formatDniDate(a) || "-"}
            </div>
            <div
              style={{
                position: "absolute",
                top: "69.69%",
                left: "32.14%",
                color: "#000",
                fontFamily: x,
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
                fontFamily: x,
                fontSize: "12px",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {formatDniExpiry(a)}
            </div>
            <div
              style={{
                position: "absolute",
                top: "66%",
                left: "66.97%",
                color: "#000",
                fontFamily: x,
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
              {l ? (
                <img
                  alt="DNI_signature"
                  src={l}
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
                fontFamily: x,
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
                fontFamily: x,
                fontSize: "15px",
                fontWeight: 600,
                lineHeight: 1.2,
                letterSpacing: "-0.3px",
                whiteSpace: "nowrap",
              }}
            >
              {formatDniNumber(i)}
            </div>
            <div
              style={{
                position: "absolute",
                top: "82.25%",
                left: "32.14%",
                color: "#000",
                fontFamily: x,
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
                fontFamily: x,
                fontSize: "8px",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {d || "697876124"}
            </div>
            <div
              style={{
                position: "absolute",
                top: "92.67%",
                left: "32.14%",
                color: "#000",
                fontFamily: x,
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
                alt="Codigo de barras"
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
                  backgroundColor: "#1a3a5c",
                  transition: "background-color 0.3s ease",
                }}
              />
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "#a0c4e0",
                  transition: "background-color 0.3s ease",
                }}
              />
            </div>
          </div>
        )}
        {!h && (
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
                fontFamily: x,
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
                <span>{(c || "-").toUpperCase()}</span>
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
                  backgroundColor: "#a0c4e0",
                  transition: "background-color 0.3s ease",
                }}
              />
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "#1a3a5c",
                  transition: "background-color 0.3s ease",
                }}
              />
            </div>
          </div>
        )}
      </div>
      <p
        style={{
          margin: "4px 0 0",
          fontSize: "10px",
          color: "#999",
          textAlign: "center",
          fontFamily: FONT_STACK,
        }}
      >
        Tocá para ver el dorso
      </p>
    </div>
  );
}
