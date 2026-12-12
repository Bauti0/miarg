"""
Rutas de autenticación:
  POST /api/auth/signin
  POST /api/auth/signup
  POST /api/auth/logout
  POST /api/auth/update-password
  POST /api/auth/verify-token/{tokenId}
  GET  /api/auth/me
"""

import logging
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, HTTPException, Response, Request, Cookie
from pydantic import BaseModel

from db import db  # tu capa de base de datos — ver db.py
from auth_utils import hash_password, verify_password, create_token, decode_token

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth")


# ── Schemas ────────────────────────────────────────────────────────────────────

class SigninBody(BaseModel):
    email: str
    password: str


class SignupBody(BaseModel):
    email: str
    password: str
    name: str
    surname: str
    dni: str
    birth: str
    sex: str
    photoKey: str
    signKey: str
    address: str
    idarg: Optional[str] = None
    dniIssueDate: Optional[str] = None
    dniExpirationDate: Optional[str] = None
    nroTramite: Optional[str] = None


class UpdatePasswordBody(BaseModel):
    password: str
    passwordUpdateToken: str
    email: Optional[str] = None

# ── POST /auth/logout ──────────────────────────────────────────────────────────
@router.post("/logout")
async def logout(request: Request, response: Response):
    had_token = "token" in request.cookies
    response.delete_cookie(key="token", path="/", httponly=True)
    return {"success": had_token}

# ── POST /auth/signin ──────────────────────────────────────────────────────────

@router.post("/signin")
async def signin(body: SigninBody, response: Response):
    user = db.users.find_by_email(body.email.lower())
    if not user or not verify_password(body.password, user["passwordHash"]):
        raise HTTPException(status_code=401, detail="Email o contraseña incorrectos")

    if user.get("banned"):
        raise HTTPException(status_code=403, detail="Tu cuenta ha sido suspendida")

    token = create_token({"sub": str(user["id"])})
    response.set_cookie(
        "token", token,
        httponly=True,
        max_age=60 * 60 * 24 * 30,
        path="/"
    )
    return {"data": _serialize_user(user)}


# ── POST /auth/signup ──────────────────────────────────────────────────────────

@router.post("/signup")
async def signup(body: SignupBody, response: Response):
    existing = db.users.find_by_email(body.email.lower())
    if existing:
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese email")

    user_data = {
        "email": body.email.lower(),
        "passwordHash": hash_password(body.password),
        "name": body.name,
        "surname": body.surname,
        "dni": body.dni,
        "birth": body.birth,
        "sex": body.sex,
        "photoKey": body.photoKey,
        "signKey": body.signKey,
        "address": body.address,
        "idarg": body.idarg,
        "dniIssueDate": body.dniIssueDate,
        "dniExpirationDate": body.dniExpirationDate,
        "nroTramite": body.nroTramite,
        "banned": False,
        "seenGuide": False,
        "requiresPasswordUpdate": False,
        "passwordUpdateToken": None,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }

    user = db.users.create(user_data)
    token = create_token({"sub": str(user["id"])})
    response.set_cookie(
        "token", token,
        httponly=True,
        max_age=60 * 60 * 24 * 30,
        path="/"
    )
    return {"data": _serialize_user(user)}


# ── POST /auth/update-password ─────────────────────────────────────────────────

@router.post("/update-password")
async def update_password(body: UpdatePasswordBody):
    # Buscar por email o por token según lo que mande el frontend
    if body.email:
        user = db.users.find_by_email(body.email.lower())
    else:
        user = db.users.find_by_password_token(body.passwordUpdateToken)

    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    if user.get("passwordUpdateToken") != body.passwordUpdateToken:
        raise HTTPException(status_code=403, detail="Token inválido")

    db.users.update(user["id"], {
        "passwordHash": hash_password(body.password),
        "requiresPasswordUpdate": False,
        "passwordUpdateToken": None,
    })

    return {"ok": True}


# ── POST /auth/verify-token/{tokenId} ─────────────────────────────────────────

@router.post("/verify-token/{tokenId}")
async def verify_token(tokenId: str, response: Response):
    user = db.users.find_by_magic_token(tokenId)
    if not user:
        raise HTTPException(status_code=404, detail="Token inválido o expirado")

    # Invalidar el token de un solo uso
    db.users.update(user["id"], {"magicToken": None})

    token = create_token({"sub": str(user["id"])})
    response.set_cookie(
            "token", token,
            httponly=True,
            max_age=60 * 60 * 24 * 30,
            path="/"
    )
    return {"data": _serialize_user(user)}


# ── GET /auth/me ───────────────────────────────────────────────────────────────

@router.get("/me")
async def me(request: Request):
    token = request.cookies.get("token")
    if not token:
        raise HTTPException(status_code=401, detail="No autenticado")

    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token inválido")

    user = db.users.find_by_id(payload["sub"])
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    print('/auth/me user: ', user)
    return {"user": _serialize_user(user)}


# ── Helper ─────────────────────────────────────────────────────────────────────

def _serialize_user(user: dict) -> dict:
    safe_fields = [
        "id", "email", "name", "surname", "dni", "birth", "sex",
        "address", "idarg", "photoKey", "signKey", "banned",
        "seenGuide", "requiresPasswordUpdate", "passwordUpdateToken",
        "createdAt", "dniIssueDate", "dniExpirationDate", "nroTramite",
        "fromCity", "validThrough",
    ]
    result = {k: user[k] for k in safe_fields if k in user}
    # fromCity / validThrough - el frontend (UserStatusBadge) los necesita
    # para decidir si muestra el banner "no disponible"
    result["fromCity"] = user.get("fromCity") or user.get("address", "")
    result["validThrough"] = user.get("validThrough") or user.get("dniExpirationDate", "2037-12-31")
    # Solo incluir rejectedCompKey si tiene valor (evita el crash del frontend)
    if user.get("rejectedCompKey"):
        result["rejectedCompKey"] = user["rejectedCompKey"]
    return result
