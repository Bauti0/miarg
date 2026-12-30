import { Router } from "express";
import { config, isMercadoPagoConfigured } from "../config.js";
import { requireAuth } from "../lib/auth.js";
import { cleanString, HttpError, parseUuid } from "../lib/http.js";
import { getSupabase } from "../lib/supabase.js";
import { getUserById, getOrderRow } from "../lib/users.js";
import {
  createPreference,
  getPayment,
  resolvePaymentForOrder,
  verifyWebhookSignature,
} from "../lib/mercadoPago.js";
import { localOrderOutcome, syncOrderWithPayment } from "../lib/orderSync.js";

export const mercadoPagoRouter = Router();

const FINAL_LOCAL_STATUSES = new Set([
  "paid",
  "approved",
  "refunded",
  "charged_back",
  "partial_refund_review",
  "manual_review",
  "checkout_closed",
  "failed",
]);

function resolveAttemptId(value) {
  const cleaned = cleanString(typeof value === "string" ? value : "", { max: 100 });
  return cleaned || null;
}

mercadoPagoRouter.post("/create-order", requireAuth, async (req, res) => {
  const packId = cleanString(String(req.body?.pack ?? ""), { max: 10 });
  const pack = config.packs[packId];
  if (!pack) throw new HttpError(400, "Pack de tokens inválido");

  const attemptId = resolveAttemptId(req.body?.attemptId);
  const userId = req.account.id;
  const userRow = await getUserById(userId);
  if (!userRow) throw new HttpError(401, "Sesión inválida");
  const sb = getSupabase();
  const nowIso = new Date().toISOString();

  if (attemptId) {
    const { data: existing, error } = await sb
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .eq("attempt_id", attemptId)
      .maybeSingle();
    if (error) throw new HttpError(500, "No se pudo consultar la orden");
    if (existing) {
      const resolved =
        Boolean(existing.credited_at || existing.reversed_at) || FINAL_LOCAL_STATUSES.has(existing.status);
      if (resolved) {
        return res.status(409).json({
          resolved: true,
          orderId: existing.id,
          error:
            existing.status === "failed"
              ? "El intento anterior fue rechazado. Iniciá una nueva compra."
              : "Este intento de compra ya fue procesado. Iniciá una nueva compra.",
        });
      }

      // Orden pendiente: reutilizamos el checkout si sigue vigente.
      if (existing.checkout_url) {
        const ageMs = Date.now() - Date.parse(existing.updated_at || existing.created_at);
        if (ageMs < 23 * 60 * 60 * 1000) {
          return res.json({ orderId: existing.id, checkout_url: existing.checkout_url, reused: true });
        }
        await sb
          .from("orders")
          .update({ status: "checkout_closed", updated_at: nowIso })
          .eq("id", existing.id)
          .eq("status", "pending");
        return res.status(409).json({
          resolved: true,
          orderId: existing.id,
          error: "El checkout anterior expiró. Iniciá una nueva compra.",
        });
      }

      // Pendiente sin URL de checkout (por ejemplo, un fallo transitorio al crear la preferencia).
      const preference = await createPreference(existing, userRow.email);
      const { error: updateError } = await sb
        .from("orders")
        .update({
          checkout_url: preference.initPoint,
          mp_preference_id: preference.id,
          status: "pending",
          updated_at: nowIso,
        })
        .eq("id", existing.id);
      if (updateError) {
        console.error("[mercadopago] No se pudo guardar el checkout:", updateError);
        throw new HttpError(500, "No se pudo guardar la orden");
      }
      return res.json({ orderId: existing.id, checkout_url: preference.initPoint, reused: true });
    }
  }

  const { data: order, error: insertError } = await sb
    .from("orders")
    .insert({
      user_id: userId,
      pack_id: packId,
      quantity: pack.quantity,
      amount: pack.price,
      currency: config.currency,
      status: "pending",
      attempt_id: attemptId,
    })
    .select("*")
    .single();
  if (insertError) {
    if (insertError.code === "23505") {
      throw new HttpError(409, "Ya hay una compra en curso para este intento. Intentá nuevamente.");
    }
    console.error("[mercadopago] insert order error:", insertError);
    throw new HttpError(500, "No se pudo crear la orden");
  }

  try {
    const preference = await createPreference(order, userRow.email);
    const { error: updateError } = await sb
      .from("orders")
      .update({
        checkout_url: preference.initPoint,
        mp_preference_id: preference.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id);
    if (updateError) {
      console.error("[mercadopago] No se pudo guardar la preferencia:", updateError);
      throw new HttpError(500, "No se pudo guardar la preferencia de pago");
    }
    return res.json({ orderId: order.id, checkout_url: preference.initPoint });
  } catch (error) {
    if (error instanceof HttpError && error.status === 503) {
      // Mercado Pago no configurado: borramos la orden para no consumir el attemptId.
      await sb.from("orders").delete().eq("id", order.id);
    } else {
      await sb
        .from("orders")
        .update({ status: "failed", updated_at: new Date().toISOString() })
        .eq("id", order.id)
        .is("credited_at", null);
    }
    throw error;
  }
});

mercadoPagoRouter.post("/verify-payment", requireAuth, async (req, res) => {
  const userId = req.account.id;
  let order = null;
  const requestedOrderId = req.body?.orderId;

  if (requestedOrderId !== undefined && requestedOrderId !== null && String(requestedOrderId).trim() !== "") {
    const id = parseUuid(String(requestedOrderId));
    if (!id) throw new HttpError(404, "Orden no encontrada");
    order = await getOrderRow(id);
    if (!order || order.user_id !== userId) throw new HttpError(404, "Orden no encontrada");
  } else {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10);
    if (error) throw new HttpError(500, "No se pudo consultar la orden");
    const orders = data ?? [];
    order =
      orders.find((item) => !item.credited_at && !item.reversed_at && !FINAL_LOCAL_STATUSES.has(item.status)) ??
      orders[0] ??
      null;
    if (!order) throw new HttpError(404, "No se encontró una orden para verificar");
  }

  // Los estados ya cerrados localmente no necesitan volver a Mercado Pago,
  // salvo "failed", que puede haber sido reintentado con el mismo checkout.
  if (
    order.reversed_at ||
    ["refunded", "charged_back", "partial_refund_review", "manual_review", "checkout_closed"].includes(order.status)
  ) {
    const outcome = await localOrderOutcome(order);
    return res.status(outcome.statusCode).json(outcome.body);
  }

  if (!isMercadoPagoConfigured()) {
    if (order.credited_at || order.status === "paid" || order.status === "failed") {
      const outcome = await localOrderOutcome(order);
      return res.status(outcome.statusCode).json(outcome.body);
    }
    throw new HttpError(503, "Mercado Pago no está configurado para verificar pagos.");
  }

  let payment = null;
  try {
    payment = await resolvePaymentForOrder(order);
  } catch (error) {
    if (order.credited_at || order.status === "paid" || order.status === "failed") {
      const outcome = await localOrderOutcome(order);
      return res.status(outcome.statusCode).json(outcome.body);
    }
    throw error;
  }

  if (!payment) {
    const outcome = await localOrderOutcome(order);
    return res.status(outcome.statusCode).json(outcome.body);
  }

  const outcome = await syncOrderWithPayment(order, payment);
  return res.status(outcome.statusCode).json(outcome.body);
});

mercadoPagoRouter.get("/webhook", (_req, res) => {
  res.json({ ok: true });
});

mercadoPagoRouter.post("/webhook", async (req, res) => {
  if (!verifyWebhookSignature(req)) {
    return res.status(401).json({ error: "Firma de webhook inválida" });
  }

  const type = req.body?.type || req.query?.type || req.query?.topic || "";
  const action = req.body?.action || "";
  const isPaymentEvent = type === "payment" || String(action).startsWith("payment.");
  if (!isPaymentEvent) return res.json({ received: true, ignored: true });

  const dataId = req.body?.data?.id ?? req.query?.["data.id"] ?? req.query?.id;
  if (!dataId) return res.json({ received: true, ignored: true });
  if (!isMercadoPagoConfigured()) {
    console.warn("[webhook] Pago recibido pero Mercado Pago no está configurado");
    return res.json({ received: true, ignored: true });
  }

  try {
    const payment = await getPayment(String(dataId));
    const orderIdRaw = payment?.external_reference ?? payment?.metadata?.order_id;
    const orderId = parseUuid(String(orderIdRaw ?? ""));
    if (!orderId) return res.json({ received: true, ignored: true, reason: "sin orden asociada" });
    const order = await getOrderRow(orderId);
    if (!order) return res.json({ received: true, ignored: true, reason: "orden inexistente" });
    await syncOrderWithPayment(order, payment);
    return res.json({ received: true });
  } catch (error) {
    console.error("[webhook] Error procesando pago:", error);
    // 500 para que Mercado Pago reintente la notificación.
    return res.status(500).json({ error: "No se pudo procesar la notificación" });
  }
});
