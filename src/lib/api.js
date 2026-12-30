export let ORDER_STATUS_LABELS = {
    pending: "Pendiente",
    paid: "Acreditada",
    approved: "Aprobada",
    failed: "Fallida",
    checkout_closed: "Checkout cerrado",
    partial_refund_review: "Revisar reembolso parcial",
    refunded: "Reembolsada",
    charged_back: "Contracargo",
  },
  formatDateTime = (e) =>
    e
      ? new Date(e).toLocaleString("es-AR", {
          dateStyle: "short",
          timeStyle: "short",
        })
      : "—";
export async function fetchJson(e, t) {
  let i = await fetch(e, {
      signal: t,
      cache: "no-store",
    }),
    n = await i.json();
  if (!i.ok) throw Error(n.error || "No se pudieron cargar los datos");
  return n;
}
