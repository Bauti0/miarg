"use client";

import React from "react";
import { Camera, RotateCcw } from "lucide-react";
import { DniCard } from "./DniCard";
import { FONT_STACK } from "../lib/format";
import { imageUrlToDataUrl } from "../lib/images";
import { removeBackground } from "../lib/images";
import { resizeImageToJpeg } from "../lib/images";
import { useSession } from "../lib/store";

export function EditDniDrawer() {
  let { menuOpen: e, setMenuOpen: t, user: i, updateDni: o, logout: r } = useSession(),
    a = i?.dni,
    [s, l] = (0, React.useState)(a?.nombre || ""),
    [d, c] = (0, React.useState)(a?.apellido || ""),
    [x, h] = (0, React.useState)(a?.dniNumero || ""),
    [u, f] = (0, React.useState)(a?.domicilio || ""),
    [g, m] = (0, React.useState)(a?.nacimiento || ""),
    [y, j] = (0, React.useState)(a?.fechaEmision || ""),
    [v, w] = (0, React.useState)(a?.sexo || ""),
    [k, S] = (0, React.useState)(a?.tramiteNumero || ""),
    [C, N] = (0, React.useState)(a?.ejemplar || ""),
    [A, I] = (0, React.useState)(a?.foto || null),
    [R, T] = (0, React.useState)(a?.firma || null),
    [E, D] = (0, React.useState)(false),
    [W, L] = (0, React.useState)(false),
    [H, M] = (0, React.useState)(false),
    [B, U] = (0, React.useState)(""),
    [$, _] = (0, React.useState)(false),
    P = (0, React.useRef)(null),
    O = (0, React.useRef)(null);
  ((0, React.useEffect)(() => {
    a &&
      (l(a.nombre || ""),
      c(a.apellido || ""),
      h(a.dniNumero || ""),
      f(a.domicilio || ""),
      m(a.nacimiento || ""),
      j(a.fechaEmision || ""),
      w(a.sexo || ""),
      S(a.tramiteNumero || ""),
      N(a.ejemplar || ""));
  }, [a]),
    (0, React.useEffect)(() => {
      if (!e || !i?.id || !i.isActive) return;
      let t = false;
      return (
        (async () => {
          try {
            let e = await fetch(`/api/dni/${i.id}/assets`, {
              cache: "no-store",
            });
            if (!e.ok) throw Error("No se pudieron cargar las imágenes");
            let n = await e.json();
            if (t) return;
            (I(n.fotoUrl ? await imageUrlToDataUrl(n.fotoUrl) : null),
              T(n.firmaUrl ? await imageUrlToDataUrl(n.firmaUrl) : null),
              D(false),
              L(false));
          } catch (e) {
            t || console.error("Error al cargar imágenes del DNI:", e);
          }
        })(),
        () => {
          t = true;
        }
      );
    }, [e, i?.id, i?.isActive]),
    (0, React.useEffect)(() => {
      if (!R || !O.current) return;
      let e = new Image();
      ((e.crossOrigin = "anonymous"),
        (e.onload = () => {
          let t = O.current?.getContext("2d");
          t && t.drawImage(e, 0, 0);
        }),
        (e.src = R));
    }, [R]));
  let V = async (e) => {
      let t = e.target.files?.[0];
      if (t && !H) {
        (U(""), M(true), (e.target.value = ""));
        try {
          let e = new FileReader();
          ((e.onloadend = async () => {
            try {
              if ("string" != typeof e.result) throw Error("No se pudo leer la foto.");
              let t = await resizeImageToJpeg(e.result, 800, 800),
                i = await removeBackground(t).catch(
                  () => (U("No se pudo quitar el fondo. Se conservó la foto."), t),
                );
              (I(i), D(true));
            } catch (e) {
              U(e instanceof Error ? e.message : "No se pudo leer la foto.");
            } finally {
              M(false);
            }
          }),
            e.readAsDataURL(t));
        } catch {
          (U("No se pudo leer la foto."), M(false));
        }
      }
    },
    q = async () => {
      if (A && !H) {
        (U(""), M(true));
        try {
          let e = await removeBackground(A);
          (I(e), D(true));
        } catch {
          U("No se pudo quitar el fondo. Se conservó la foto.");
        } finally {
          M(false);
        }
      }
    },
    X = (e) => {
      let t = O.current;
      if (!t) return;
      let i = t.getContext("2d");
      if (!i) return;
      _(true);
      let n = t.getBoundingClientRect(),
        o = "touches" in e ? e.touches[0].clientX - n.left : e.nativeEvent.offsetX,
        r = "touches" in e ? e.touches[0].clientY - n.top : e.nativeEvent.offsetY;
      (i.beginPath(), i.moveTo(o, r));
    },
    Y = (e) => {
      if (!$) return;
      let t = O.current;
      if (!t) return;
      let i = t.getContext("2d");
      if (!i) return;
      let n = t.getBoundingClientRect(),
        o = "touches" in e ? e.touches[0].clientX - n.left : e.nativeEvent.offsetX,
        r = "touches" in e ? e.touches[0].clientY - n.top : e.nativeEvent.offsetY;
      ((i.lineWidth = 2), (i.lineCap = "round"), (i.strokeStyle = "#000"), i.lineTo(o, r), i.stroke());
    },
    J = () => {
      if (!$) return;
      _(false);
      let e = O.current;
      e && (T(e.toDataURL()), L(true));
    },
    G = async () => {
      if (i?.id)
        try {
          let e = {
            nombre: s,
            apellido: d,
            dniNumero: x,
            domicilio: u,
            nacimiento: g,
            fechaEmision: y,
            sexo: v,
            tramiteNumero: k,
            ejemplar: C,
          };
          (E && (e.foto = A), W && (e.firma = R));
          let n = await fetch(`/api/dni/${i.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(e),
          });
          if (!n.ok) {
            let e = await n.json();
            console.error("Error al guardar:", e.error);
            return;
          }
          (o({
            nombre: s,
            apellido: d,
            dniNumero: x,
            domicilio: u,
            nacimiento: g,
            fechaEmision: y,
            sexo: v,
            tramiteNumero: k,
            ejemplar: C,
          }),
            D(false),
            L(false),
            t(false));
        } catch (e) {
          console.error("Error al guardar datos:", e);
        }
    },
    Q = async () => {
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
        });
      } catch {
      } finally {
        (t(false), r());
      }
    };
  return e ? (
    <>
      <div
        onClick={() => t(false)}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.4)",
          zIndex: 999,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          bottom: 0,
          width: "300px",
          background: "#fff",
          zIndex: 1e3,
          boxShadow: "2px 0 16px rgba(0,0,0,0.15)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            background: "#362FC1",
            color: "#fff",
            padding: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "18px",
              fontFamily: FONT_STACK,
              fontWeight: 600,
            }}
          >
            Editar Datos
          </h2>
          <button
            onClick={() => t(false)}
            style={{
              background: "none",
              border: "none",
              color: "#fff",
              cursor: "pointer",
              fontSize: "22px",
            }}
          >
            ✕
          </button>
        </div>
        <div
          style={{
            flex: 1,
            overflow: "auto",
            padding: "16px",
          }}
        >
          <DniCard
            nombre={s || "Nombre"}
            apellido={d || "Apellido"}
            dniNumero={x || "00000000"}
            sexo={v}
            nacimiento={g}
            fechaEmision={y}
            foto={A}
            firma={R}
            tramiteNumero={k}
            domicilio={u}
          />
          <div
            style={{
              textAlign: "center",
              marginBottom: "16px",
            }}
          >
            <input
              type="file"
              ref={P}
              accept="image/*"
              disabled={H}
              onChange={V}
              style={{
                display: "none",
              }}
            />
            {B && <p role="status">{B}</p>}
            <button
              type="button"
              onClick={() => P.current?.click()}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
                margin: "0 auto",
              }}
            >
              <div
                style={{
                  width: "70px",
                  height: "70px",
                  borderRadius: "50%",
                  border: "3px solid #362FC1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#fff",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                }}
              >
                {A ? (
                  <img
                    src={A}
                    alt="Foto"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <Camera size={28} color="#362FC1" />
                )}
              </div>
              <span
                style={{
                  color: "#362FC1",
                  fontSize: "14px",
                  fontWeight: 500,
                  fontFamily: FONT_STACK,
                }}
              >
                Seleccionar foto
              </span>
            </button>
          </div>
          {A && (
            <button
              type="button"
              onClick={q}
              disabled={H}
              style={{
                background: H ? "#ccc" : "#362FC1",
                border: "none",
                borderRadius: "8px",
                color: "#fff",
                padding: "8px 16px",
                fontSize: "13px",
                fontWeight: 500,
                cursor: H ? "not-allowed" : "pointer",
                fontFamily: FONT_STACK,
                marginBottom: "16px",
                width: "100%",
              }}
            >
              {H ? "Eliminando fondo..." : "Quitar fondo"}
            </button>
          )}
          <div
            style={{
              marginBottom: "16px",
            }}
          >
            <label
              style={{
                color: "#362FC1",
                fontSize: "14px",
                fontWeight: 500,
                display: "block",
                marginBottom: "6px",
                fontFamily: FONT_STACK,
              }}
            >
              Firma
            </label>
            <div
              style={{
                background: "#fff",
                borderRadius: "8px",
                border: "1px solid #dbdbdb",
                padding: "8px",
              }}
            >
              <canvas
                ref={O}
                width={480}
                height={100}
                onMouseDown={X}
                onMouseMove={Y}
                onMouseUp={J}
                onMouseLeave={J}
                onTouchStart={X}
                onTouchMove={Y}
                onTouchEnd={J}
                style={{
                  width: "100%",
                  height: "100px",
                  border: "1px solid #000",
                  borderRadius: "4px",
                  cursor: "crosshair",
                  touchAction: "none",
                }}
              />
              <button
                type="button"
                onClick={() => {
                  let e = O.current;
                  if (!e) return;
                  let t = e.getContext("2d");
                  (t && t.clearRect(0, 0, e.width, e.height), T(null), L(true));
                }}
                style={{
                  marginTop: "8px",
                  background: "#fff",
                  border: "1px solid #362FC1",
                  borderRadius: "8px",
                  color: "#362FC1",
                  padding: "6px 16px",
                  fontSize: "13px",
                  cursor: "pointer",
                  fontFamily: FONT_STACK,
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <RotateCcw size={14} />
                {" Limpiar"}
              </button>
            </div>
          </div>
          <DrawerField label="Nombre" value={s} onChange={l} />
          <DrawerField label="Apellido" value={d} onChange={c} />
          <DrawerField label="DNI" value={x} onChange={h} />
          <DrawerField label="Domicilio" value={u} onChange={f} multiline={true} />
          <DrawerField label="Fecha de Nacimiento" value={g} onChange={m} />
          <DrawerField label="Fecha de Emisión" value={y} onChange={j} />
          <DrawerField label="Sexo" value={v} onChange={w} />
          <DrawerField label="Trámite N°" value={k} onChange={S} />
          <DrawerField label="Ejemplar" value={C} onChange={N} />
        </div>
        <div
          style={{
            padding: "16px",
            borderTop: "1px solid #eee",
          }}
        >
          <button
            onClick={G}
            style={{
              width: "100%",
              padding: "10px",
              background: "#3333cc",
              color: "#fff",
              border: "none",
              borderRadius: "25px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: FONT_STACK,
            }}
          >
            Guardar
          </button>
          <button
            onClick={Q}
            style={{
              width: "100%",
              padding: "10px",
              marginTop: "8px",
              background: "#fff",
              color: "#b3261e",
              border: "1px solid #d8b8b5",
              borderRadius: "25px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: FONT_STACK,
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </>
  ) : null;
}
export function DrawerField({ label: e, value: t, onChange: i, multiline: o = false }) {
  let r = {
    width: "100%",
    padding: "8px 10px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "14px",
    fontFamily: FONT_STACK,
    boxSizing: "border-box",
  };
  return (
    <div
      style={{
        marginBottom: "12px",
      }}
    >
      <label
        style={{
          display: "block",
          fontSize: "12px",
          color: "#666",
          marginBottom: "4px",
          fontFamily: FONT_STACK,
        }}
      >
        {e}
      </label>
      {o ? (
        <textarea
          aria-label={e}
          rows={2}
          wrap="off"
          value={t}
          onChange={(e) => i(e.target.value)}
          style={{
            ...r,
            resize: "vertical",
            whiteSpace: "pre",
            overflowX: "auto",
          }}
        />
      ) : (
        <input value={t} onChange={(e) => i(e.target.value)} style={r} />
      )}
    </div>
  );
}
