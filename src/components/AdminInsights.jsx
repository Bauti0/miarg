"use client";

import React from "react";
import { ORDER_STATUS_LABELS } from "../lib/api";
import { fetchJson } from "../lib/api";
import { formatDateTime } from "../lib/api";

export function AdminOrdersList({ orders: e, onSelectUser: t }) {
  return (
    <ul className="admin-insights-orders-list">
      {e.map((e) => (
        <li key={e.id}>
          <div className="admin-insights-order-top">
            <strong>{`${new Intl.NumberFormat("es-AR").format(e.amount)} ${e.currency}`}</strong>
            <span className="admin-insights-status">{ORDER_STATUS_LABELS[e.status] ?? e.status}</span>
          </div>
          {e.user && (
            <button type="button" className="admin-insights-user-link" onClick={() => t?.(e.user.id)}>
              {e.user.dni ? `${e.user.dni.apellido}, ${e.user.dni.nombre}` : e.user.email}
            </button>
          )}
          <div className="admin-insights-meta">
            {formatDateTime(e.createdAt)}
            {" · "}
            {e.quantity}
            {" token(s) · Paquete "}
            {e.packId}
          </div>
          <div className="admin-insights-id">
            {"Orden: "}
            {e.id}
          </div>
        </li>
      ))}
    </ul>
  );
}
export function AdminInsights({ selectedUserId: e, onSelectUser: t, refreshKey: i }) {
  let [o, r] = (0, React.useState)(null),
    [a, s] = (0, React.useState)(""),
    [l, d] = (0, React.useState)(null),
    [c, x] = (0, React.useState)(""),
    [h, u] = (0, React.useState)(false),
    [f, g] = (0, React.useState)(null),
    [m, y] = (0, React.useState)(""),
    [b, j] = (0, React.useState)(true),
    [v, F] = (0, React.useState)("all"),
    [z, N] = (0, React.useState)(""),
    [A, I] = (0, React.useState)(""),
    [R, T] = (0, React.useState)(1);
  ((0, React.useEffect)(() => {
    let e = new AbortController();
    return (
      fetchJson("/api/admin/overview", e.signal)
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
    }, [e, i]),
    (0, React.useEffect)(() => {
      let e = new AbortController(),
        t = new URLSearchParams({
          status: v,
          page: String(R),
        });
      return (
        z && t.set("from", z),
        A && t.set("to", A),
        fetchJson(`/api/admin/orders?${t}`, e.signal)
          .then((e) => {
            (g(e), y(""), j(false));
          })
          .catch((t) => {
            e.signal.aborted || (y(t.message), j(false));
          }),
        () => e.abort()
      );
    }, [v, z, A, R, i]));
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
        {!o && !a && <p>Cargando resumen…</p>}
        {o && (
          <div className="admin-insights-metrics">
            {[
              ["Usuarios registrados", o.total],
              ["Documentos activos", o.active],
              ["Usuarios sin tokens", o.withoutTokens],
              ["Tokens disponibles", o.tokens],
              ["Deuda de tokens", o.tokenDebt],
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
                  ["Tokens", String(l.user.tokens)],
                  ["Deuda de tokens", String(l.user.tokenDebt)],
                ].map(([e, t]) => (
                  <div key={e}>
                    <dt>{e}</dt>
                    <dd>{t}</dd>
                  </div>
                ))}
              </dl>
              <h3>Últimas órdenes</h3>
              {l.orders.length ? (
                <AdminOrdersList orders={l.orders} />
              ) : (
                <p>Este usuario no tiene órdenes.</p>
              )}
            </>
          )}
        </section>
      )}
      <section aria-labelledby="admin-orders-heading" className="admin-insights-panel">
        <h2 id="admin-orders-heading">Órdenes</h2>
        <div className="admin-insights-filters">
          <label>
            Estado
            <select
              value={v}
              onChange={(e) => {
                (F(e.target.value), T(1), j(true));
              }}
            >
              <option value="all">Todos</option>
              <option value="pending">Pendientes</option>
              <option value="paid">Acreditadas</option>
              <option value="approved">Aprobadas</option>
              <option value="checkout_closed">Checkout cerrado</option>
              <option value="refunded">Reembolsadas</option>
              <option value="charged_back">Contracargos</option>
              <option value="failed">Fallidas</option>
              <option value="partial_refund_review">Revisar reembolso parcial</option>
            </select>
          </label>
          <label>
            Desde (UTC)
            <input
              type="date"
              value={z}
              max={A || void 0}
              onChange={(e) => {
                (N(e.target.value), T(1), j(true));
              }}
            />
          </label>
          <label>
            Hasta (UTC)
            <input
              type="date"
              value={A}
              min={z || void 0}
              onChange={(e) => {
                (I(e.target.value), T(1), j(true));
              }}
            />
          </label>
        </div>
        {b && <p>Cargando órdenes…</p>}
        {m && (
          <p role="alert" className="admin-insights-error">
            {m}
          </p>
        )}
        {!b && !m && f && (
          <>
            <p className="admin-insights-meta">
              {f.total}
              {" orden(es) · página "}
              {f.page}
              {" de "}
              {Math.max(1, Math.ceil(f.total / f.pageSize))}
            </p>
            {f.orders.length ? (
              <AdminOrdersList orders={f.orders} onSelectUser={E} />
            ) : (
              <p>No hay órdenes con esos filtros.</p>
            )}
            <div className="admin-insights-pagination">
              <button
                type="button"
                disabled={R <= 1}
                onClick={() => {
                  (T(R - 1), j(true));
                }}
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={R * f.pageSize >= f.total}
                onClick={() => {
                  (T(R + 1), j(true));
                }}
              >
                Siguiente
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
