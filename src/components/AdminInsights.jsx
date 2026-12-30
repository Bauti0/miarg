"use client";

import React from "react";
import { fetchJson } from "../lib/api";
import { formatDateTime } from "../lib/api";

export function AdminInsights({ selectedUserId: e, onSelectUser: t, refreshKey: i }) {
  let [o, r] = (0, React.useState)(null),
    [a, s] = (0, React.useState)(""),
    [l, d] = (0, React.useState)(null),
    [c, x] = (0, React.useState)(""),
    [h, u] = (0, React.useState)(false),
    [f, g] = (0, React.useState)(null),
    [m, y] = (0, React.useState)(""),
    [b, j] = (0, React.useState)(true);
  ((0, React.useEffect)(() => {
    let e = new AbortController();
    return (
      fetchJson("/api/admin/users", e.signal)
        .then((e) => {
          (r(e), s(""));
        })
        .catch((t) => {
          e.signal.aborted || s(t.message);
        }),
      () => e.abort()
    );
  }, [i]),
    (0, React.useEffect)(() => {
      if (!e) return;
      let t = new AbortController();
      return (
        u(true),
        d(null),
        x(""),
        fetchJson(`/api/admin/users/${encodeURIComponent(e)}`, t.signal)
          .then((e) => {
            (d(e), x(""), u(false));
          })
          .catch((e) => {
            t.signal.aborted || (x(e.message), u(false));
          }),
        () => t.abort()
      );
    }, [e, i]));
  let E = (e) => {
    (d(null), x(""), u(!!e), t(e));
  };
  return (
    <div className="admin-insights">
      <section aria-labelledby="admin-overview-heading">
        <h2 id="admin-overview-heading">Resumen operativo</h2>
        {a && (
          <p role="alert" className="admin-insights-error">
            {a}
          </p>
        )}
        {!o && !a && <p>Cargando usuarios…</p>}
        {o && (
          <div className="admin-insights-metrics">
            {[
              ["Usuarios registrados", o.length],
              ["Documentos activos", o.filter((e) => e.isActive).length],
              ["Documentos inactivos", o.filter((e) => !e.isActive).length],
            ].map(([e, t]) => (
              <div key={e} className="admin-insights-metric">
                <span>{e}</span>
                <strong>{new Intl.NumberFormat("es-AR").format(Number(t))}</strong>
              </div>
            ))}
          </div>
        )}
      </section>
      {e && (
        <section id="admin-user-detail" aria-labelledby="admin-user-heading" className="admin-insights-panel">
          <div className="admin-insights-heading">
            <h2 id="admin-user-heading">Ficha de usuario</h2>
            <button type="button" onClick={() => E(null)} aria-label="Cerrar ficha">
              Cerrar
            </button>
          </div>
          {h && <p>Cargando ficha…</p>}
          {c && (
            <p role="alert" className="admin-insights-error">
              {c}
            </p>
          )}
          {l?.user.id === e && (
            <>
              <strong>{l.user.dni ? `${l.user.dni.apellido}, ${l.user.dni.nombre}` : l.user.email}</strong>
              <dl className="admin-insights-detail-grid">
                {[
                  ["Email", l.user.email],
                  ["DNI", l.user.dni?.dniNumero ?? "—"],
                  ["Estado del documento", l.user.isActive ? "Activo" : "Inactivo"],
                  ["Registrado", formatDateTime(l.user.createdAt)],
                  ["Activado", formatDateTime(l.user.activatedAt)],
                  ["Vence (estimado)", formatDateTime(l.user.expiresAt)],
                ].map(([e, t]) => (
                  <div key={e}>
                    <dt>{e}</dt>
                    <dd>{t}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </section>
      )}
    </div>
  );
}
