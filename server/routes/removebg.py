"""
Ruta /api/removebg
Elimina el fondo de una imagen localmente con rembg (sin apikey de remove.bg).
Recibe { image_base64: "..." } y devuelve { image_base64: "data:image/png;base64,..." }
"""

import asyncio
import base64
import logging
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, field_validator
from rembg import remove

from config import settings

logger = logging.getLogger(__name__)
router = APIRouter()

MAX_BYTES = int(settings.MAX_IMAGE_SIZE_MB * 1024 * 1024)


# ── Schema de entrada ──────────────────────────────────────────────────────────
class RemoveBgRequest(BaseModel):
    image_base64: str

    @field_validator("image_base64")
    @classmethod
    def strip_data_uri(cls, v: str) -> str:
        """Elimina el prefijo data:image/...;base64, si existe."""
        if "," in v:
            v = v.split(",", 1)[1]
        return v.strip()


# ── Endpoint ───────────────────────────────────────────────────────────────────
@router.post("/removebg")
async def remove_background(payload: RemoveBgRequest):
    """
    Elimina el fondo de la imagen usando rembg (proceso local, sin API key).
    Recibe { image_base64: "..." } y devuelve { image_base64: "data:image/png;base64,..." }
    """
    # 1. Decodificar base64
    try:
        image_bytes = base64.b64decode(payload.image_base64, validate=True)
    except Exception:
        raise HTTPException(status_code=400, detail="image_base64 no es base64 válido")

    # 2. Validar tamaño
    if len(image_bytes) > MAX_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Imagen demasiado grande. Máximo permitido: {settings.MAX_IMAGE_SIZE_MB} MB",
        )

    # 3. Remover fondo localmente con rembg (tarea bloqueante: no bloquear el event loop)
    try:
        result_bytes = await asyncio.to_thread(remove, image_bytes)
    except Exception as e:
        logger.error("Error al remover el fondo: %s", e)
        raise HTTPException(status_code=500, detail="No se pudo procesar la imagen")

    # 4. Devolver imagen resultante en base64
    result_b64 = base64.b64encode(result_bytes).decode()
    return {"image_base64": f"data:image/png;base64,{result_b64}"}
