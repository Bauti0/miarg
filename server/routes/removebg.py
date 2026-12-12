"""
Ruta /api/removebg
Recibe una imagen en base64, la envía a remove.bg y devuelve el resultado.
"""

import base64
import logging
import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, field_validator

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
    Proxy hacia la API de remove.bg.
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

    # 3. Llamar a remove.bg
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                settings.REMOVEBG_URL,
                headers={"X-Api-Key": settings.REMOVEBG_API_KEY},
                files={"image_file": ("image.png", image_bytes, "image/png")},
                data={"size": "auto"},
            )

        if response.status_code != 200:
            error_text = response.text
            logger.error("remove.bg error %s: %s", response.status_code, error_text)
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Error de remove.bg: {error_text}",
            )

    except httpx.TimeoutException:
        logger.error("Timeout al conectar con remove.bg")
        raise HTTPException(status_code=504, detail="Timeout al conectar con remove.bg")
    except httpx.RequestError as e:
        logger.error("Error de red: %s", e)
        raise HTTPException(status_code=502, detail="No se pudo conectar con remove.bg")

    # 4. Devolver imagen resultante en base64
    result_b64 = base64.b64encode(response.content).decode()
    return {"image_base64": f"data:image/png;base64,{result_b64}"}
