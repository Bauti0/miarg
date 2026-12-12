"""
Rutas de usuario:
  PUT /api/user/update
"""

import json
import logging
from typing import Optional
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from db import db
from auth_utils import decode_token

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/user")


class UserUpdateBody(BaseModel):
    name: Optional[str] = None
    surname: Optional[str] = None
    address: Optional[str] = None
    photoKey: Optional[str] = None
    signKey: Optional[str] = None
    seenGuide: Optional[bool] = None
    dni: Optional[str] = None
    nroTramite: Optional[str] = None
    dniIssueDate: Optional[str] = None
    dniExpirationDate: Optional[str] = None
    birth: Optional[str] = None
    idarg: Optional[str] = None
    sex: Optional[str] = None
    oldDniBg: Optional[bool] = None
    dataPosition: Optional[dict] = None


@router.put("/update")
async def update_user(body: UserUpdateBody, request: Request):
    token = request.cookies.get("token")
    if not token:
        raise HTTPException(status_code=401, detail="No autenticado")

    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token inválido")

    # Solo guardar los campos que realmente vinieron en el body
    fields_to_update = {k: v for k, v in body.model_dump().items() if v is not None}

    if not fields_to_update:
        raise HTTPException(status_code=400, detail="No hay campos para actualizar")

    if "dataPosition" in fields_to_update and isinstance(fields_to_update["dataPosition"], dict):
        fields_to_update["dataPosition"] = json.dumps(fields_to_update["dataPosition"], ensure_ascii=False)
    db.users.update(payload["sub"], fields_to_update)
    return {"ok": True}
