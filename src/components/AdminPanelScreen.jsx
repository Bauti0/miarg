"use client";

import React from "react";
import { AdminInsights } from "./AdminInsights";
import { ArrowLeft, RefreshCw, Search, FileText, Bell, ShieldOff } from "lucide-react";
import { FONT_STACK } from "../lib/format";
import { useSession } from "../lib/store";

export function AdminPanelScreen() {
  let { setView: e, setUser: t, user: i } = useSession(),
    [o, r] = (0, React.useState)(null),
    [a, s] = (0, React.useState)(true),
    [l, d] = (0, React.useState)(null),
    [c, x] = (0, React.useState)({}),
    [h, u] = (0, React.useState)(null),
    [f, g] = (0, React.useState)(null),
    [m, y] = (0, React.useState)(""),
    [j, v] = (0, React.useState)(null),
    [w, k] = (0, React.useState)(0),
    S = (e) => {
      (v(e),
        e &&
          window.setTimeout(
            () =>
              document.getElementById("admin-user-detail")?.scrollIntoView({
                block: "start",
              }),
            0,
          ));
    },
    F = (e) => {
      if (!e) return [];
      if (!m.trim()) return e;
      let t = m.toLowerCase().trim();
      return e.filter((e) => {
        let i = (e.dni?.nombre || "").toLowerCase(),
          n = (e.dni?.apellido || "").toLowerCase(),
          o = e.email.toLowerCase(),
          r = (e.dni?.dniNumero || "").toLowerCase();
        return i.includes(t) || n.includes(t) || o.includes(t) || r.includes(t);
      });
    },
    z = async () => {
      s(true);
      try {
        let e = await fetch("/api/admin/users"),
          t = await e.json();
        if (!e.ok) return void u(t.error || "Error al cargar usuarios");
        (r(t.users), u(null), k((e) => e + 1));
      } catch {
        u("Error de conexión");
      } finally {
        s(false);
      }
    };
  (0, React.useEffect)(() => {
    z();
  }, []);
  let A = async (e, n) => {
      (d(e), u(null), g(null));
      try {
        let o = await fetch("/api/admin/activate", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userId: e,
              isActive: n,
            }),
          }),
          r = await o.json();
        if (!o.ok) return void u(r.error || "Error al activar");
        (g(n ? "Cuenta activada ✓" : "Cuenta desactivada ✓"),
          i &&
            e === i.id &&
            t({
              ...i,
              isActive: n,
            }),
          await z());
      } catch {
        u("Error de conexión");
      } finally {
        (d(null), setTimeout(() => g(null), 3e3));
      }
    },
    I = async (e) => {
      let n = parseInt(c[e] || "0", 10);
      if (n && !(n <= 0)) {
        (d(e), u(null), g(null));
        try {
          let o = await fetch("/api/admin/activate", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                userId: e,
                addTokens: n,
              }),
            }),
            r = await o.json();
          if (!o.ok) return void u(r.error || "Error al asignar tokens");
          (g(
            r.appliedToDebt
              ? `Se aplicaron ${r.appliedToDebt} a un ajuste pendiente y se asignaron los restantes ✓`
              : `Se asignaron ${n} token(s) ✓`,
          ),
            x((t) => ({
              ...t,
              [e]: "",
            })),
            i && e === i.id && r.user && t(r.user),
            await z());
        } catch {
          u("Error de conexión");
        } finally {
          (d(null), setTimeout(() => g(null), 3e3));
        }
      }
    },
    R = async (e) => {
      let n = parseInt(c[e] || "0", 10);
      if (n && !(n <= 0)) {
        (d(e), u(null), g(null));
        try {
          let o = await fetch("/api/admin/activate", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                userId: e,
                addTokens: -n,
              }),
            }),
            r = await o.json();
          if (!o.ok) return void u(r.error || "Error al quitar tokens");
          (g(`Se quitaron ${n} token(s) ✓`),
            x((t) => ({
              ...t,
              [e]: "",
            })),
            i && e === i.id && r.user && t(r.user),
            await z());
        } catch {
          u("Error de conexión");
        } finally {
          (d(null), setTimeout(() => g(null), 3e3));
        }
      }
    },
    T = F(o?.filter((e) => !e.isActive)) || [],
    E = F(o?.filter((e) => e.isActive)) || [];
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
          onClick={() => e("home")}
          style={{
            background: "none",
            border: "none",
            color: "#fff",
            cursor: "pointer",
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
          Admin Panel
        </span>
        <button
          onClick={z}
          style={{
            background: "none",
            border: "none",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          <RefreshCw size={22} />
        </button>
      </header>
      <div
        style={{
          padding: "16px",
        }}
      >
        {h && (
          <div
            style={{
              background: "#ffebee",
              borderRadius: "8px",
              padding: "12px 16px",
              marginBottom: "12px",
              border: "1px solid #ef9a9a",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "14px",
                color: "#c62828",
                fontFamily: FONT_STACK,
              }}
            >
              {h}
            </p>
          </div>
        )}
        {f && (
          <div
            style={{
              background: "#e8f5e9",
              borderRadius: "8px",
              padding: "12px 16px",
              marginBottom: "12px",
              border: "1px solid #a5d6a7",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "14px",
                color: "#2e7d32",
                fontFamily: FONT_STACK,
              }}
            >
              {f}
            </p>
          </div>
        )}
        <AdminInsights selectedUserId={j} onSelectUser={S} refreshKey={w} />
        {!a && (
          <div
            style={{
              position: "relative",
              marginBottom: "16px",
            }}
          >
            <Search
              size={16}
              color="#9e9e9e"
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
              }}
            />
            <input
              type="text"
              placeholder="Buscar por nombre, email o DNI..."
              value={m}
              onChange={(e) => y(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px 10px 34px",
                border: "2px solid #e0e0e0",
                borderRadius: "10px",
                fontSize: "14px",
                fontFamily: FONT_STACK,
                outline: "none",
                boxSizing: "border-box",
                background: "#fff",
              }}
            />
            {m && (
              <button
                onClick={() => y("")}
                style={{
                  position: "absolute",
                  right: "8px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "#9e9e9e",
                  cursor: "pointer",
                  padding: "4px",
                }}
              >
                <FileText size={16} />
              </button>
            )}
          </div>
        )}
        {a ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px 0",
            }}
          >
            <RefreshCw
              size={32}
              color="#362FC1"
              style={{
                animation: "spin 1s linear infinite",
              }}
            />
            <p
              style={{
                color: "#757575",
                fontFamily: FONT_STACK,
                marginTop: "12px",
              }}
            >
              Cargando usuarios...
            </p>
          </div>
        ) : (
          <>
            <div
              style={{
                marginBottom: "20px",
              }}
            >
              <h3
                style={{
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#e65100",
                  fontFamily: FONT_STACK,
                  margin: "0 0 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <Bell size={18} />
                Pendientes ({T.length})
              </h3>
              {0 === T.length ? (
                <div
                  style={{
                    background: "#fff",
                    borderRadius: "10px",
                    padding: "20px",
                    textAlign: "center",
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      color: "#9e9e9e",
                      fontFamily: FONT_STACK,
                      fontSize: "14px",
                    }}
                  >
                    No hay usuarios pendientes
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  {T.map((e) => (
                    <div
                      key={e.id}
                      style={{
                        background: "#fff",
                        borderRadius: "10px",
                        padding: "14px 16px",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                        borderLeft: "4px solid #ff9800",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                        }}
                      >
                        <div
                          style={{
                            flex: 1,
                          }}
                        >
                          <p
                            style={{
                              margin: 0,
                              fontSize: "15px",
                              fontWeight: 600,
                              color: "#212121",
                              fontFamily: FONT_STACK,
                            }}
                          >
                            {e.dni ? `${e.dni.apellido}, ${e.dni.nombre}` : "Sin datos"}
                          </p>
                          <p
                            style={{
                              margin: "2px 0 0",
                              fontSize: "13px",
                              color: "#757575",
                              fontFamily: FONT_STACK,
                            }}
                          >
                            {e.email}
                          </p>
                          <p
                            style={{
                              margin: "2px 0 0",
                              fontSize: "13px",
                              color: "#9e9e9e",
                              fontFamily: FONT_STACK,
                            }}
                          >
                            {"DNI: "}
                            {e.dni?.dniNumero || "-"}
                            {" · Tokens: "}
                            {e.tokens}
                            {e.tokenDebt > 0 ? ` · Ajuste: ${e.tokenDebt}` : ""}
                            {" · Registrado: "}
                            {new Date(e.createdAt).toLocaleDateString("es")}
                          </p>
                          <button
                            type="button"
                            onClick={() => S(e.id)}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#362FC1",
                              fontWeight: 600,
                              padding: "8px 0",
                              cursor: "pointer",
                              fontFamily: FONT_STACK,
                            }}
                          >
                            Ver ficha
                          </button>
                          <div
                            style={{
                              display: "flex",
                              gap: "6px",
                              marginTop: "8px",
                            }}
                          >
                            <input
                              type="number"
                              min="1"
                              placeholder="Tokens"
                              value={c[e.id] || ""}
                              onChange={(t) =>
                                x((i) => ({
                                  ...i,
                                  [e.id]: t.target.value,
                                }))
                              }
                              style={{
                                width: "70px",
                                padding: "4px 6px",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                fontSize: "13px",
                              }}
                            />
                            <button
                              onClick={() => I(e.id)}
                              disabled={l === e.id || !c[e.id] || 0 >= parseInt(c[e.id] || "0")}
                              style={{
                                background: "#ff9800",
                                border: "none",
                                borderRadius: "6px",
                                color: "#fff",
                                padding: "4px 10px",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: "pointer",
                                fontFamily: FONT_STACK,
                              }}
                            >
                              + Tokens
                            </button>
                            <button
                              onClick={() => R(e.id)}
                              disabled={l === e.id || !c[e.id] || 0 >= parseInt(c[e.id] || "0")}
                              style={{
                                background: "#ef5350",
                                border: "none",
                                borderRadius: "6px",
                                color: "#fff",
                                padding: "4px 10px",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: "pointer",
                                fontFamily: FONT_STACK,
                              }}
                            >
                              - Tokens
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h3
                style={{
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#2e7d32",
                  fontFamily: FONT_STACK,
                  margin: "0 0 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <ShieldOff size={18} />
                Activas ({E.length})
              </h3>
              {0 === E.length ? (
                <div
                  style={{
                    background: "#fff",
                    borderRadius: "10px",
                    padding: "20px",
                    textAlign: "center",
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      color: "#9e9e9e",
                      fontFamily: FONT_STACK,
                      fontSize: "14px",
                    }}
                  >
                    No hay usuarios activos
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  {E.map((e) => (
                    <div
                      key={e.id}
                      style={{
                        background: "#fff",
                        borderRadius: "10px",
                        padding: "14px 16px",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                        borderLeft: "4px solid #4caf50",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                        }}
                      >
                        <div
                          style={{
                            flex: 1,
                          }}
                        >
                          <p
                            style={{
                              margin: 0,
                              fontSize: "15px",
                              fontWeight: 600,
                              color: "#212121",
                              fontFamily: FONT_STACK,
                            }}
                          >
                            {e.dni ? `${e.dni.apellido}, ${e.dni.nombre}` : "Sin datos"}
                          </p>
                          <p
                            style={{
                              margin: "2px 0 0",
                              fontSize: "13px",
                              color: "#757575",
                              fontFamily: FONT_STACK,
                            }}
                          >
                            {e.email}
                          </p>
                          <p
                            style={{
                              margin: "2px 0 0",
                              fontSize: "13px",
                              color: "#9e9e9e",
                              fontFamily: FONT_STACK,
                            }}
                          >
                            {"DNI: "}
                            {e.dni?.dniNumero || "-"}
                            {" · Tokens restantes: "}
                            {e.tokens}
                          </p>
                          <button
                            type="button"
                            onClick={() => S(e.id)}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#362FC1",
                              fontWeight: 600,
                              padding: "8px 0",
                              cursor: "pointer",
                              fontFamily: FONT_STACK,
                            }}
                          >
                            Ver ficha
                          </button>
                          <div
                            style={{
                              display: "flex",
                              gap: "6px",
                              marginTop: "8px",
                            }}
                          >
                            <input
                              type="number"
                              min="1"
                              placeholder="Tokens"
                              value={c[e.id] || ""}
                              onChange={(t) =>
                                x((i) => ({
                                  ...i,
                                  [e.id]: t.target.value,
                                }))
                              }
                              style={{
                                width: "70px",
                                padding: "4px 6px",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                fontSize: "13px",
                              }}
                            />
                            <button
                              onClick={() => I(e.id)}
                              disabled={l === e.id || !c[e.id] || 0 >= parseInt(c[e.id] || "0")}
                              style={{
                                background: "#4caf50",
                                border: "none",
                                borderRadius: "6px",
                                color: "#fff",
                                padding: "4px 10px",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: "pointer",
                                fontFamily: FONT_STACK,
                              }}
                            >
                              + Tokens
                            </button>
                            <button
                              onClick={() => R(e.id)}
                              disabled={l === e.id || !c[e.id] || 0 >= parseInt(c[e.id] || "0")}
                              style={{
                                background: "#ef5350",
                                border: "none",
                                borderRadius: "6px",
                                color: "#fff",
                                padding: "4px 10px",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: "pointer",
                                fontFamily: FONT_STACK,
                              }}
                            >
                              - Tokens
                            </button>
                          </div>
                        </div>
                        <button
                          onClick={() => A(e.id, false)}
                          disabled={l === e.id}
                          style={{
                            background: l === e.id ? "#ef9a9a" : "#f44336",
                            border: "none",
                            borderRadius: "8px",
                            color: "#fff",
                            padding: "8px 14px",
                            fontSize: "13px",
                            fontWeight: 600,
                            cursor: l === e.id ? "not-allowed" : "pointer",
                            fontFamily: FONT_STACK,
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                            marginLeft: "10px",
                          }}
                        >
                          {l === e.id ? "..." : "Desactivar"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
