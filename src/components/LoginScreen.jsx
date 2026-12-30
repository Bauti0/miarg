"use client";

import React from "react";
import { FONT_STACK } from "../lib/format";
import { useSession } from "../lib/store";

export function LoginScreen() {
  let { setView: e, setUser: t, setLoading: i, setError: o, isLoading: r, error: a } = useSession(),
    [s, l] = (0, React.useState)(""),
    [d, c] = (0, React.useState)(""),
    [x, h] = (0, React.useState)(false),
    [u, f] = (0, React.useState)(false),
    [g, m] = (0, React.useState)(false),
    y = "" !== s.trim() && "" !== d.trim(),
    j = async (n) => {
      if ((n.preventDefault(), y)) {
        i(true);
        try {
          let i = await fetch("/api/auth/login", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                email: s,
                password: d,
              }),
            }),
            n = await i.json();
          if (!i.ok) return void o(n.error || "Error al iniciar sesión");
          (t(n.user), e("home"));
        } catch {
          o("Error de conexión");
        } finally {
          i(false);
        }
      }
    };
  return (
    <div
      className="flex flex-col items-center justify-center w-full"
      style={{
        minHeight: "100vh",
        maxWidth: "550px",
        margin: "0 auto",
      }}
    >
      <div
        style={{
          background: "#fff",
          border: "1px solid #dbdbdb",
          borderRadius: "1px",
          padding: "10px 0",
          marginBottom: "10px",
          width: "100%",
        }}
      >
        <form
          onSubmit={j}
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "0 5px",
            width: "100%",
          }}
          noValidate={true}
        >
          <h2
            style={{
              fontFamily: FONT_STACK,
              color: "#8e8e8e",
              fontSize: "20px",
              fontWeight: 500,
              margin: "10px 40px 30px",
              textAlign: "center",
            }}
          >
            Inicia sesión
          </h2>
          <FloatingInput
            label="Correo electronico"
            value={s}
            onChange={l}
            focused={x}
            setFocused={h}
            margin="0 40px 15px"
          />
          <FloatingInput
            label="Contraseña"
            value={d}
            onChange={c}
            focused={u}
            setFocused={f}
            type="password"
            margin="0 40px 15px"
          />
          <div
            style={{
              alignItems: "center",
              display: "flex",
              justifyContent: "center",
              width: "100%",
            }}
          >
            <button
              type="submit"
              disabled={!y || r}
              onMouseEnter={() => m(true)}
              onMouseLeave={() => m(false)}
              style={{
                fontFamily: "Arial, sans-serif",
                background: !y || r ? "#362FC180" : g ? "#2a24a0" : "#362FC1",
                border: "none",
                borderRadius: "12px",
                boxShadow: g && y ? "0 8px 15px -3px #0000004d" : "0 6px 15px -5px #0000004d",
                color: "#fff",
                cursor: y && !r ? "pointer" : "not-allowed",
                fontSize: "14px",
                fontWeight: 600,
                letterSpacing: "0.5px",
                padding: "12px 25px",
                textAlign: "center",
                textTransform: "uppercase",
                transition: "all 0.3s ease",
                transform: g && y ? "translateY(-2px)" : "none",
                width: "80%",
              }}
            >
              {r ? "Entrando..." : "Entrar"}
            </button>
          </div>
        </form>
        {a && (
          <p
            style={{
              color: "red",
              textAlign: "center",
              fontSize: "14px",
              margin: "10px 40px 0",
            }}
          >
            {a}
          </p>
        )}
        <p
          style={{
            color: "#262626",
            fontSize: "14px",
            margin: "15px",
            textAlign: "center",
            fontFamily: FONT_STACK,
          }}
        >
          <a
            href="#"
            style={{
              color: "#362FC1",
              textDecoration: "none",
            }}
            onClick={(e) => e.preventDefault()}
          >
            ¿Olvidaste tu contraseña?
          </a>
        </p>
      </div>
      <div
        style={{
          alignItems: "center",
          background: "#fff",
          border: "1px solid #dbdbdb",
          borderRadius: "1px",
          display: "flex",
          justifyContent: "center",
          padding: "10px 0",
          width: "100%",
        }}
      >
        <p
          style={{
            color: "#262626",
            fontSize: "14px",
            margin: "15px",
            fontFamily: FONT_STACK,
          }}
        >
          ¿No tienes cuenta?{" "}
          <a
            href="#"
            style={{
              color: "#362FC1",
              textDecoration: "none",
              fontWeight: 600,
            }}
            onClick={(t) => {
              (t.preventDefault(), e("register"));
            }}
          >
            Registrarse
          </a>
        </p>
      </div>
    </div>
  );
}
export function FloatingInput({
  label: e,
  value: t,
  onChange: i,
  focused: o,
  setFocused: r,
  type: a = "text",
  margin: s = "0 40px 15px",
}) {
  let l = o || t;
  return (
    <div
      style={{
        margin: s,
      }}
    >
      <div
        style={{
          background: "#fafafa",
          border: o ? "1px solid #a8a8a8" : "1px solid #dbdbdb",
          borderRadius: "3px",
          display: "flex",
          transition: "border-color 0.1s ease-out",
        }}
      >
        <label
          style={{
            display: "flex",
            height: "36px",
            minWidth: 0,
            position: "relative",
            width: "100%",
          }}
        >
          <span
            style={{
              color: "#8e8e8e",
              fontSize: "12px",
              height: "36px",
              left: "8px",
              lineHeight: "36px",
              overflow: "hidden",
              pointerEvents: "none",
              position: "absolute",
              right: 0,
              textOverflow: "ellipsis",
              transformOrigin: "left",
              transition: "transform 0.1s ease-out",
              userSelect: "none",
              whiteSpace: "nowrap",
              transform: l ? "scale(0.83333) translateY(-10px)" : "none",
            }}
          >
            {e}
          </span>
          <input
            type={a}
            value={t}
            onChange={(e) => i(e.target.value)}
            onFocus={() => r(true)}
            onBlur={() => r(false)}
            style={{
              background: "#fafafa",
              border: "none",
              borderRadius: "3px",
              fontSize: l ? "12px" : "16px",
              overflow: "hidden",
              padding: l ? "14px 0 2px 8px" : "9px 0 7px 8px",
              textOverflow: "ellipsis",
              width: "100%",
              outline: "none",
              color: "#333",
              fontFamily: FONT_STACK,
              boxSizing: "border-box",
            }}
          />
        </label>
      </div>
    </div>
  );
}
