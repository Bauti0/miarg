"use client";

import React from "react";
import { ArrowLeft, RotateCcw, Camera } from "lucide-react";
import { DniCard } from "./DniCard";
import { FONT_STACK } from "../lib/format";
import { removeBackground } from "../lib/images";
import { resizeImageToJpeg } from "../lib/images";
import { useSession } from "../lib/store";

export function RegisterScreen() {
  let { setView: e, setUser: t, setLoading: i, setError: o, isLoading: r, error: a } = useSession(),
    [s, l] = (0, React.useState)(""),
    [d, c] = (0, React.useState)(""),
    [x, h] = (0, React.useState)(""),
    [u, f] = (0, React.useState)(""),
    [g, m] = (0, React.useState)(""),
    [y, j] = (0, React.useState)(""),
    [v, w] = (0, React.useState)(""),
    [k, S] = (0, React.useState)(""),
    [C, A] = (0, React.useState)(""),
    [I, R] = (0, React.useState)(""),
    [T, E] = (0, React.useState)(""),
    [D, W] = (0, React.useState)(null),
    [L, H] = (0, React.useState)(null),
    [M, B] = (0, React.useState)(false),
    U = (0, React.useRef)(null),
    [$, _] = (0, React.useState)(false),
    P = (0, React.useRef)(null),
    O = (e) => {
      let t = U.current;
      if (!t) return;
      let i = t.getContext("2d");
      if (!i) return;
      _(true);
      let n = t.getBoundingClientRect(),
        o = "touches" in e ? e.touches[0].clientX - n.left : e.nativeEvent.offsetX,
        r = "touches" in e ? e.touches[0].clientY - n.top : e.nativeEvent.offsetY;
      (i.beginPath(), i.moveTo(o, r));
    },
    V = (e) => {
      if (!$) return;
      let t = U.current;
      if (!t) return;
      let i = t.getContext("2d");
      if (!i) return;
      let n = t.getBoundingClientRect(),
        o = "touches" in e ? e.touches[0].clientX - n.left : e.nativeEvent.offsetX,
        r = "touches" in e ? e.touches[0].clientY - n.top : e.nativeEvent.offsetY;
      ((i.lineWidth = 2), (i.lineCap = "round"), (i.strokeStyle = "#000"), i.lineTo(o, r), i.stroke());
    },
    q = () => {
      _(false);
      let e = U.current;
      e && W(e.toDataURL());
    },
    X = async (e) => {
      let t = e.target.files?.[0];
      if (t && !M) {
        (o(null), B(true), (e.target.value = ""));
        try {
          let e = new FileReader();
          ((e.onloadend = async () => {
            try {
              if ("string" != typeof e.result) throw Error("No se pudo leer la foto.");
              let t = await resizeImageToJpeg(e.result, 800, 800);
              H(t);
            } catch (e) {
              o(e instanceof Error ? e.message : "No se pudo leer la foto.");
            } finally {
              B(false);
            }
          }),
            e.readAsDataURL(t));
        } catch {
          (o("Error al procesar la imagen"), B(false));
        }
      }
    },
    Y = async () => {
      if (L && !M) {
        B(true);
        try {
          let e = await removeBackground(L);
          H(e);
        } catch {
          o("Error al eliminar el fondo");
        } finally {
          B(false);
        }
      }
    },
    J = async (n) => {
      if ((n.preventDefault(), !M)) {
        if (I !== T) return void o("Las contraseñas no coinciden");
        if (I.length < 6) return void o("La contraseña debe tener mínimo 6 caracteres");
        if (!v) return void o("Seleccioná tu sexo");
        i(true);
        try {
          let i = await fetch("/api/auth/register", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                email: C,
                password: I,
                nombre: s,
                apellido: d,
                dniNumero: x,
                domicilio: u,
                nacimiento: g,
                fechaEmision: y,
                sexo: v,
                firma: D,
                foto: L,
                tramiteNumero: k,
              }),
            }),
            n = await i.json();
          if (!i.ok) return void o(n.error || "Error al registrarse");
          (t(n.user), e("install-guide"));
        } catch {
          o("Error de conexión");
        } finally {
          i(false);
        }
      }
    };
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
          justifyContent: "space-between",
          padding: "55px 16px 16px",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <button
          onClick={() => e("login")}
          style={{
            background: "none",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            padding: 0,
          }}
        >
          <ArrowLeft size={24} />
        </button>
        <span
          style={{
            color: "#fff",
            fontSize: "17px",
            fontWeight: 600,
            fontFamily: FONT_STACK,
          }}
        >
          Registro
        </span>
        <div
          style={{
            width: 24,
          }}
        />
      </header>
      <div
        style={{
          padding: "16px",
          maxWidth: "550px",
          margin: "0 auto",
        }}
      >
        <DniCard
          nombre={s || "Nombre"}
          apellido={d || "Apellido"}
          dniNumero={x || "00000000"}
          sexo={v}
          nacimiento={g}
          fechaEmision={y}
          foto={L}
          firma={D}
          tramiteNumero={k}
          domicilio={u}
        />
        <p
          style={{
            color: "#8e8e8e",
            fontSize: "14px",
            textAlign: "center",
            margin: "20px 0 15px",
            fontFamily: FONT_STACK,
          }}
        >
          Completa tus datos
        </p>
        <form
          onSubmit={J}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <FormField label="Nombre" value={s} onChange={l} />
          <FormField label="Apellido" value={d} onChange={c} />
          <FormField label="DNI" value={x} onChange={h} type="number" />
          <FormField label="Tramite No" value={k} onChange={S} />
          <FormField label="Domicilio" value={u} onChange={f} multiline={true} />
          <div>
            <label
              style={{
                color: "#8e8e8e",
                fontSize: "14px",
                display: "block",
                marginBottom: "4px",
                fontFamily: FONT_STACK,
              }}
            >
              Nacimiento
            </label>
            <input
              type="date"
              value={g}
              onChange={(e) => m(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #dbdbdb",
                borderRadius: "3px",
                fontSize: "14px",
                background: "#fafafa",
                color: "#333",
                fontFamily: FONT_STACK,
                boxSizing: "border-box",
              }}
            />
          </div>
          <div>
            <label
              style={{
                color: "#8e8e8e",
                fontSize: "14px",
                display: "block",
                marginBottom: "4px",
                fontFamily: FONT_STACK,
              }}
            >
              Fecha de emisión
            </label>
            <input
              type="date"
              value={y}
              onChange={(e) => j(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #dbdbdb",
                borderRadius: "3px",
                fontSize: "14px",
                background: "#fafafa",
                color: "#333",
                fontFamily: FONT_STACK,
                boxSizing: "border-box",
              }}
            />
          </div>
          <div>
            <label
              style={{
                color: "#8e8e8e",
                fontSize: "14px",
                display: "block",
                marginBottom: "4px",
                fontFamily: FONT_STACK,
              }}
            >
              Sexo
            </label>
            <div
              style={{
                display: "flex",
                gap: "20px",
                padding: "8px 0",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  cursor: "pointer",
                  fontFamily: FONT_STACK,
                  fontSize: "14px",
                  color: "#333",
                }}
              >
                <input
                  type="radio"
                  name="sexo"
                  value="M"
                  checked={"M" === v}
                  onChange={() => w("M")}
                  style={{
                    accentColor: "#362FC1",
                  }}
                />
                {" Masculino"}
              </label>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  cursor: "pointer",
                  fontFamily: FONT_STACK,
                  fontSize: "14px",
                  color: "#333",
                }}
              >
                <input
                  type="radio"
                  name="sexo"
                  value="F"
                  checked={"F" === v}
                  onChange={() => w("F")}
                  style={{
                    accentColor: "#362FC1",
                  }}
                />
                {" Femenino"}
              </label>
            </div>
          </div>
          <div>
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
                ref={U}
                width={480}
                height={120}
                onMouseDown={O}
                onMouseMove={V}
                onMouseUp={q}
                onMouseLeave={q}
                onTouchStart={O}
                onTouchMove={V}
                onTouchEnd={q}
                style={{
                  width: "100%",
                  height: "120px",
                  border: "1px solid #000",
                  borderRadius: "4px",
                  cursor: "crosshair",
                  touchAction: "none",
                }}
              />
              <button
                type="button"
                onClick={() => {
                  let e = U.current;
                  if (!e) return;
                  let t = e.getContext("2d");
                  (t && t.clearRect(0, 0, e.width, e.height), W(null));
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
          <div
            style={{
              textAlign: "center",
            }}
          >
            <input
              type="file"
              ref={P}
              accept="image/*"
              onChange={X}
              style={{
                display: "none",
              }}
            />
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
                {L ? (
                  <img
                    src={L}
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
          {L && (
            <button
              type="button"
              onClick={Y}
              disabled={M}
              style={{
                background: M ? "#ccc" : "#362FC1",
                border: "none",
                borderRadius: "8px",
                color: "#fff",
                padding: "8px 16px",
                fontSize: "13px",
                fontWeight: 500,
                cursor: M ? "not-allowed" : "pointer",
                fontFamily: FONT_STACK,
                marginTop: "4px",
              }}
            >
              {M ? "Eliminando fondo..." : "Quitar fondo"}
            </button>
          )}
          <div
            style={{
              borderTop: "1px solid #dbdbdb",
              margin: "8px 0",
              paddingTop: "8px",
            }}
          >
            <FormField label="Email" value={C} onChange={A} type="email" />
            <FormField label="Contraseña (mínimo 6 caracteres)" value={I} onChange={R} type="password" />
            <FormField label="Confirmar contraseña" value={T} onChange={E} type="password" />
          </div>
          {a && (
            <p
              style={{
                color: "red",
                fontSize: "14px",
                textAlign: "center",
                fontFamily: FONT_STACK,
              }}
            >
              {a}
            </p>
          )}
          <button
            type="submit"
            disabled={r}
            style={{
              background: r ? "#362FC180" : "#362FC1",
              border: "none",
              borderRadius: "12px",
              color: "#fff",
              fontSize: "14px",
              fontWeight: 600,
              letterSpacing: "0.5px",
              padding: "14px 30px",
              cursor: r ? "not-allowed" : "pointer",
              textTransform: "uppercase",
              transition: "all 0.3s ease",
              boxShadow: "0 6px 15px -5px rgba(0,0,0,0.3)",
              width: "100%",
              fontFamily: "Arial, sans-serif",
            }}
          >
            {r ? "Registrando..." : "Registrarse"}
          </button>
          <div
            style={{
              height: 40,
            }}
          />
        </form>
      </div>
    </div>
  );
}
export function FormField({ label: e, value: t, onChange: i, type: o = "text", multiline: r = false }) {
  let a = {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #dbdbdb",
    borderRadius: "3px",
    fontSize: "14px",
    background: "#fafafa",
    color: "#333",
    fontFamily: FONT_STACK,
    boxSizing: "border-box",
    outline: "none",
  };
  return (
    <div>
      <label
        style={{
          color: "#8e8e8e",
          fontSize: "14px",
          display: "block",
          marginBottom: "4px",
          fontFamily: FONT_STACK,
        }}
      >
        {e}
      </label>
      {r ? (
        <textarea
          aria-label={e}
          rows={2}
          wrap="off"
          value={t}
          onChange={(e) => i(e.target.value)}
          style={{
            ...a,
            resize: "vertical",
            whiteSpace: "pre",
            overflowX: "auto",
          }}
        />
      ) : (
        <input type={o} value={t} onChange={(e) => i(e.target.value)} style={a} />
      )}
    </div>
  );
}
