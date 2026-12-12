"""
Ruta /api/removebg
Recibe una imagen en base64, la envía a BGNinja (gratis, sin API key)
y devuelve el resultado en base64.
"""

import base64
import logging
import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, field_validator

logger = logging.getLogger(__name__)
router = APIRouter()

MAX_BYTES = 10 * 1024 * 1024  # 10 MB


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
    Proxy hacia BGNinja (gratis, sin API key).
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
            detail=f"Imagen demasiado grande. Máximo permitido: {MAX_BYTES // (1024 * 1024)} MB",
        )

    # 3. Llamar a BGNinja (sin API key, sin cuenta)
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                "https://bgninja.com/api/remove",
                files={"file": ("image.png", image_bytes, "image/png")},
            )

        if response.status_code == 429:
            raise HTTPException(
                status_code=429,
                detail="Límite diario de BGNinja alcanzado (10 peticiones por IP). Intenta más tarde.",
            )
        if response.status_code == 422:
            detail = response.json().get("detail", "Error de validación en BGNinja")
            raise HTTPException(status_code=422, detail=str(detail))
        if response.status_code != 200:
            logger.error("BGNinja error %s: %s", response.status_code, response.text[:200])
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Error de BGNinja: {response.status_code}",
            )

    except httpx.TimeoutException:
        logger.error("Timeout al conectar con BGNinja")
        raise HTTPException(status_code=504, detail="Timeout al conectar con BGNinja")
    except httpx.RequestError as e:
        logger.error("Error de red con BGNinja: %s", e)
        raise HTTPException(status_code=502, detail="No se pudo conectar con BGNinja")
    except HTTPException:
        raise

    # 4. Devolver imagen resultante en base64 (mismo contrato que antes)
    result_b64 = base64.b64encode(response.content).decode()
    return {"image_base64": f"data:image/png;base64,{result_b64}"}
