import crypto from "node:crypto";
import { config, isMercadoPagoConfigured } from "../config.js";
import { HttpError } from "./http.js";

const MP_API = "https://api.mercadopago.com";

function assertConfigured() {
  if (!isMercadoPagoConfigured()) {
    throw new HttpError(503, "Mercado Pago no está configurado (falta MP_ACCESS_TOKEN).");
  }
}

async function mpRequest(path, { method = "GET", body, headers = {} } = {}) {
  assertConfigured();
  let response;
  try {
    response = await fetch(`${MP_API}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${config.mercadoPagoToken}`,
        "Content-Type": "application/json",
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    throw new HttpError(502, "No se pudo conectar con Mercado Pago", { cause: error?.message });
  }

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!response.ok) {
    const detail = data?.message || data?.error || `HTTP ${response.status}`;
    console.error(`[mercadopago] ${method} ${path} → ${response.status}:`, data ?? text);
    throw new HttpError(502, "Mercado Pago rechazó la operación", { mpStatus: response.status, mpDetail: detail });
  }
  return data;
}

function buildBackUrls(orderId) {
  const base = config.appUrl;
  return {
    success: `${base}/?payment_success=true&app_order_id=${encodeURIComponent(orderId)}`,
    failure: `${base}/?payment_failure=true&app_order_id=${encodeURIComponent(orderId)}`,
    pending: `${base}/?payment_pending=true&app_order_id=${encodeURIComponent(orderId)}`,
  };
}

export async function createPreference(order, userEmail) {
  const backUrls = buildBackUrls(order.id);
  const body = {
    items: [
      {
        id: `${order.pack_id}-tokens`,
        title: order.pack_id === "1" ? "Mi Argentina · 1 token (24 hs)" : `Mi Argentina · ${order.quantity} tokens`,
        description: "Activación del DNI digital en Mi Argentina por 24 horas por token.",
        category_id: "services",
        quantity: 1,
        currency_id: order.currency,
        unit_price: Number(order.amount),
      },
    ],
    payer: { email: userEmail },
    external_reference: order.id,
    metadata: {
      order_id: order.id,
      user_id: order.user_id,
      pack_id: order.pack_id,
      quantity: order.quantity,
    },
    back_urls: backUrls,
    notification_url: `${config.appUrl}/api/mercadopago/webhook`,
    statement_descriptor: "MIARGENTINA",
  };
  // Mercado Pago exige URLs HTTPS para auto_return.
  if (config.appUrl.startsWith("https://")) body.auto_return = "approved";

  const preference = await mpRequest("/checkout/preferences", {
    method: "POST",
    body,
    headers: { "X-Idempotency-Key": `miarg-pref-${order.id}` },
  });

  return {
    id: preference.id,
    initPoint: config.mercadoPagoUseSandbox ? preference.sandbox_init_point : preference.init_point,
  };
}

export async function getPayment(paymentId) {
  return mpRequest(`/v1/payments/${encodeURIComponent(paymentId)}`);
}

export async function searchPaymentsByOrder(orderId) {
  const params = new URLSearchParams({
    external_reference: orderId,
    sort: "date_created",
    criteria: "desc",
    limit: "20",
  });
  const result = await mpRequest(`/v1/payments/search?${params.toString()}`);
  return Array.isArray(result?.results) ? result.results : [];
}

/**
 * Busca el pago relevante para una orden:
 * 1) el pago ya conciliado (para detectar reembolsos/contracargos),
 * 2) el pago indicado por webhook,
 * 3) el último pago aprobado o, si no hay, el más reciente.
 */
export async function resolvePaymentForOrder(order, preferredPaymentId = null) {
  // Si la orden ya fue acreditada, el pago conciliado manda: permite detectar
  // su reembolso o contracargo aunque haya otros intentos posteriores.
  if (order?.credited_at && order?.mp_payment_id) {
    try {
      return await getPayment(order.mp_payment_id);
    } catch (error) {
      console.warn(`[mercadopago] No se pudo leer el pago ${order.mp_payment_id}:`, error?.message);
    }
  }
  if (preferredPaymentId) {
    try {
      return await getPayment(preferredPaymentId);
    } catch (error) {
      console.warn(`[mercadopago] No se pudo leer el pago ${preferredPaymentId}:`, error?.message);
    }
  }
  const payments = await searchPaymentsByOrder(order.id);
  return payments.find((payment) => payment.status === "approved") ?? payments[0] ?? null;
}

export function verifyWebhookSignature(req) {
  const secret = config.mercadoPagoWebhookSecret;
  if (!secret) return true; // sin secreto configurado no se exige firma
  const signature = req.get("x-signature");
  const requestId = req.get("x-request-id");
  const dataId = req.query?.["data.id"] ?? req.body?.data?.id;
  if (!signature || !requestId || !dataId) return false;
  const parts = Object.fromEntries(
    signature.split(",").map((part) => {
      const [key, ...rest] = part.trim().split("=");
      return [key, rest.join("=")];
    }),
  );
  if (!parts.ts || !parts.v1) return false;
  const manifest = `id:${String(dataId).toLowerCase()};request-id:${requestId};ts:${parts.ts};`;
  const expected = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(parts.v1, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
