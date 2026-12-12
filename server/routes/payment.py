"""
Rutas de pagos:
  GET  /api/payment-info/info      — devuelve CVU y alias
  POST /api/payment/create         — crea un pago con comprobante
  POST /api/redirect/complete      — marca redirect de pago como completado
"""

import logging
from typing import Optional
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from db import db
from auth_utils import decode_token
from config import settings

logger = logging.getLogger(__name__)

payment_info_router = APIRouter(prefix="/payment-info")
payment_router = APIRouter(prefix="/payment")
redirect_router = APIRouter(prefix="/redirect")


# ── GET /payment-info/info ─────────────────────────────────────────────────────

@payment_info_router.get("/info")
async def get_payment_info(request: Request):
    _require_auth(request)
    # Devuelve los datos de pago configurados (CVU / alias)
    # Podés hardcodearlos en .env o guardarlos en DB
    return {
        "cvu": settings.PAYMENT_CVU,
        "alias": settings.PAYMENT_ALIAS,
    }


# ── POST /payment/create ───────────────────────────────────────────────────────

class PaymentCreateBody(BaseModel):
    imageKey: str           # key del comprobante subido con /upload/file
    clientName: str
    clientDni: str
    amount: int
    phoneNumber: str


SUCCESS_CODE = 200  # El frontend compara con Vl (constante interna)
                    # Ajustá este valor según lo que use tu backend real

@payment_router.post("/create")
async def create_payment(body: PaymentCreateBody, request: Request):
    user_id = _require_auth(request)

    payment = db.payments.create({
        "userId": user_id,
        "imageKey": body.imageKey,
        "clientName": body.clientName,
        "clientDni": body.clientDni,
        "amount": body.amount,
        "phoneNumber": body.phoneNumber,
        "status": "pending",
    })

    # El frontend espera paymentCode para decidir si redirigir a /pricing/waiting
    # o a /pricing/invalidpayment. Devolvé SUCCESS_CODE si el pago fue aceptado.
    return {
        "paymentCode": SUCCESS_CODE,
        "paymentId": payment["id"],
    }


# ── POST /redirect/complete ────────────────────────────────────────────────────

class RedirectCompleteBody(BaseModel):
    trackingId: Optional[str] = None


@redirect_router.post("/complete")
async def redirect_complete(body: RedirectCompleteBody, request: Request):
    """
    El frontend llama esto cuando vuelve de un redirect de pago externo.
    Podés registrar el trackingId en DB si lo necesitás.
    """
    if body.trackingId:
        logger.info("Redirect completado, trackingId=%s", body.trackingId)
        # await db.redirects.mark_complete(body.trackingId)  # si llevás registro

    return {"ok": True}


# ── Helper ─────────────────────────────────────────────────────────────────────

def _require_auth(request: Request) -> str:
    """Valida cookie de sesión y devuelve el user_id. Lanza 401 si no está autenticado."""
    token = request.cookies.get("token")
    if not token:
        raise HTTPException(status_code=401, detail="No autenticado")
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token inválido")
    return payload["sub"]
