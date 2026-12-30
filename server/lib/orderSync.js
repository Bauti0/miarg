import { getSupabase } from "./supabase.js";
import { HttpError } from "./http.js";
import { getUserById, rpcCreditOrder, rpcReverseOrder } from "./users.js";

const PAID_STATUSES = new Set(["paid", "approved"]);
const REVERSED_STATUSES = new Set(["refunded", "charged_back"]);
const REVIEW_STATUSES = new Set(["partial_refund_review", "manual_review", "checkout_closed"]);

async function balancesFor(userId) {
  const user = await getUserById(userId);
  return { tokens: Number(user?.tokens ?? 0), tokenDebt: Number(user?.token_debt ?? 0) };
}

/** Respuesta armada solo con el estado local de la orden (sin consultar Mercado Pago). */
export async function localOrderOutcome(order) {
  const base = {
    orderId: order.id,
    quantity: Number(order.quantity ?? 0),
    ...(await balancesFor(order.user_id)),
  };
  const status = order.status;

  // Si la orden ya fue revertida, manda la reversión aunque el status haya quedado desactualizado.
  if (order.reversed_at) {
    const reversedStatus = REVERSED_STATUSES.has(status) ? status : "refunded";
    return {
      statusCode: 200,
      body: {
        ...base,
        success: true,
        status: reversedStatus,
        alreadyProcessed: true,
        reversed: true,
        tokensAdded: 0,
        appliedToDebt: 0,
      },
    };
  }
  if (PAID_STATUSES.has(status)) {
    const credited = Number(order.tokens_credited ?? order.quantity ?? 0);
    return {
      statusCode: 200,
      body: {
        ...base,
        success: true,
        status: "paid",
        alreadyProcessed: true,
        tokensAdded: credited,
        appliedToDebt: Math.max(0, Number(order.quantity ?? 0) - credited),
      },
    };
  }
  if (REVERSED_STATUSES.has(status)) {
    return {
      statusCode: 200,
      body: {
        ...base,
        success: true,
        status,
        alreadyProcessed: true,
        reversed: Boolean(order.reversed_at),
        tokensAdded: 0,
        appliedToDebt: 0,
      },
    };
  }
  if (status === "partial_refund_review") {
    return {
      statusCode: 409,
      body: {
        ...base,
        success: false,
        status,
        error: "El pago tuvo un reembolso parcial y quedó en revisión.",
      },
    };
  }
  if (status === "manual_review") {
    return {
      statusCode: 409,
      body: { ...base, success: false, status, error: "El pago quedó en revisión manual." },
    };
  }
  if (status === "checkout_closed") {
    return {
      statusCode: 409,
      body: { ...base, success: false, status, error: "El checkout fue cerrado. Iniciá una nueva compra." },
    };
  }
  if (status === "failed") {
    return {
      statusCode: 409,
      body: { ...base, success: false, status, error: "El pago fue rechazado. Podés intentar nuevamente." },
    };
  }
  return {
    statusCode: 200,
    body: { ...base, success: false, status: "pending" },
  };
}

/**
 * Sincroniza una orden con un pago de Mercado Pago y devuelve la misma forma
 * de respuesta que usa /api/mercadopago/verify-payment.
 * Es idempotente: credit_order / reverse_order usan credited_at y reversed_at.
 */
export async function syncOrderWithPayment(order, payment) {
  const sb = getSupabase();
  const mpStatus = String(payment?.status || "").toLowerCase();
  const paymentId = payment?.id != null ? String(payment.id) : null;
  const now = new Date().toISOString();

  if (payment?.external_reference && String(payment.external_reference) !== order.id) {
    return {
      statusCode: 409,
      body: {
        orderId: order.id,
        success: false,
        status: "manual_review",
        error: "El pago no corresponde a esta orden.",
        ...(await balancesFor(order.user_id)),
      },
    };
  }

  // Eventos viejos (aprobado/pendiente/rechazado) no deben pisar una orden ya
  // revertida, en revisión por reembolso parcial o acreditada.
  const STALE_AFTER_CREDIT = new Set(["pending", "in_process", "authorized", "rejected", "cancelled"]);
  if (
    (PAID_STATUSES.has(mpStatus) && (order.reversed_at || order.status === "partial_refund_review")) ||
    (order.credited_at && !order.reversed_at && STALE_AFTER_CREDIT.has(mpStatus))
  ) {
    const outcome = await localOrderOutcome(order);
    return { statusCode: outcome.statusCode, body: outcome.body };
  }

  if (mpStatus === "approved") {
    const expected = Number(order.amount);
    const paid = Number(payment?.transaction_amount);
    const amountMismatch = Number.isFinite(paid) && Number.isFinite(expected) && paid + 0.009 < expected;
    const currencyMismatch = Boolean(payment?.currency_id && payment.currency_id !== order.currency);
    if (amountMismatch || currencyMismatch) {
      await sb
        .from("orders")
        .update({ status: "manual_review", mp_status: mpStatus, mp_payment_id: paymentId, updated_at: now })
        .eq("id", order.id);
      return {
        statusCode: 409,
        body: {
          orderId: order.id,
          success: false,
          status: "manual_review",
          error: "El monto o la moneda del pago no coinciden con la orden. Quedó en revisión.",
          quantity: Number(order.quantity ?? 0),
          ...(await balancesFor(order.user_id)),
        },
      };
    }

    const result = await rpcCreditOrder({ orderId: order.id, paymentId, mpStatus, status: "paid" });
    if (!result?.ok) throw new HttpError(500, result?.error || "No se pudo acreditar la orden");
    return {
      statusCode: 200,
      body: {
        orderId: order.id,
        success: true,
        status: "paid",
        tokens: Number(result.tokens ?? 0),
        tokenDebt: Number(result.tokenDebt ?? 0),
        quantity: Number(result.quantity ?? order.quantity ?? 0),
        tokensAdded: Number(result.tokensAdded ?? 0),
        appliedToDebt: Number(result.appliedToDebt ?? 0),
        alreadyProcessed: Boolean(result.alreadyProcessed),
      },
    };
  }

  if (["pending", "in_process", "authorized"].includes(mpStatus)) {
    await sb
      .from("orders")
      .update({ mp_status: mpStatus, updated_at: now })
      .eq("id", order.id)
      .is("credited_at", null)
      .is("reversed_at", null);
    return {
      statusCode: 200,
      body: {
        orderId: order.id,
        success: false,
        status: "pending",
        quantity: Number(order.quantity ?? 0),
        ...(await balancesFor(order.user_id)),
      },
    };
  }

  if (mpStatus === "rejected" || mpStatus === "cancelled") {
    const status = mpStatus === "rejected" ? "failed" : "checkout_closed";
    await sb
      .from("orders")
      .update({ status, mp_status: mpStatus, mp_payment_id: paymentId, updated_at: now })
      .eq("id", order.id)
      .is("credited_at", null)
      .is("reversed_at", null);
    return {
      statusCode: 409,
      body: {
        orderId: order.id,
        success: false,
        status,
        error:
          mpStatus === "rejected"
            ? "El pago fue rechazado. Podés intentar nuevamente."
            : "El pago fue cancelado. Iniciá una nueva compra.",
        quantity: Number(order.quantity ?? 0),
        ...(await balancesFor(order.user_id)),
      },
    };
  }

  if (mpStatus === "refunded" || mpStatus === "charged_back") {
    const result = await rpcReverseOrder({ orderId: order.id, paymentId, mpStatus, status: mpStatus });
    if (!result?.ok) throw new HttpError(500, result?.error || "No se pudo revertir la orden");
    return {
      statusCode: 200,
      body: {
        orderId: order.id,
        success: true,
        status: mpStatus,
        tokens: Number(result.tokens ?? 0),
        tokenDebt: Number(result.tokenDebt ?? 0),
        quantity: Number(result.quantity ?? order.quantity ?? 0),
        tokensAdded: 0,
        appliedToDebt: 0,
        alreadyProcessed: Boolean(result.alreadyProcessed),
        reversed: Boolean(result.reversed),
      },
    };
  }

  if (mpStatus === "partially_refunded") {
    await sb
      .from("orders")
      .update({ status: "partial_refund_review", mp_status: mpStatus, mp_payment_id: paymentId, updated_at: now })
      .eq("id", order.id);
    return {
      statusCode: 409,
      body: {
        orderId: order.id,
        success: false,
        status: "partial_refund_review",
        error: "El pago tuvo un reembolso parcial y quedó en revisión.",
        quantity: Number(order.quantity ?? 0),
        ...(await balancesFor(order.user_id)),
      },
    };
  }

  if (mpStatus === "in_mediation") {
    await sb
      .from("orders")
      .update({ status: "manual_review", mp_status: mpStatus, mp_payment_id: paymentId, updated_at: now })
      .eq("id", order.id);
    return {
      statusCode: 409,
      body: {
        orderId: order.id,
        success: false,
        status: "manual_review",
        error: "El pago quedó en revisión manual.",
        quantity: Number(order.quantity ?? 0),
        ...(await balancesFor(order.user_id)),
      },
    };
  }

  // Estado desconocido: no tocamos el saldo ni la orden.
  return {
    statusCode: 200,
    body: {
      orderId: order.id,
      success: false,
      status: "pending",
      quantity: Number(order.quantity ?? 0),
      ...(await balancesFor(order.user_id)),
    },
  };
}

export { REVIEW_STATUSES, PAID_STATUSES, REVERSED_STATUSES };
