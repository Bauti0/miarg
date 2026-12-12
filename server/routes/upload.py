"""
Rutas de upload:
  POST /api/upload/file        — recibe multipart FormData, devuelve { key }
  POST /api/upload/base64      — recibe { data: base64 }, devuelve { key }
"""
from fastapi.responses import FileResponse as FR

import base64
import logging
import uuid
from pathlib import Path

from fastapi import APIRouter, HTTPException, UploadFile, File, Request
from pydantic import BaseModel

from config import settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/upload")

UPLOAD_DIR = Path(settings.UPLOAD_DIR)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_MIME = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_BYTES = int(settings.MAX_IMAGE_SIZE_MB * 1024 * 1024)


def _save_bytes(data: bytes, extension: str = "png") -> str:
    """Guarda bytes en disco y devuelve la key (nombre de archivo sin ruta)."""
    key = f"{uuid.uuid4().hex}.{extension}"
    (UPLOAD_DIR / key).write_bytes(data)
    return key


# ── POST /upload/file ──────────────────────────────────────────────────────────

@router.post("/file")
async def upload_file(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_MIME:
        raise HTTPException(status_code=400, detail="Tipo de archivo no permitido")

    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail=f"Archivo demasiado grande. Máximo: {settings.MAX_IMAGE_SIZE_MB} MB")

    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else "png"
    key = _save_bytes(data, ext)
    return {"key": key}


# ─ GET ─────────────────────────────────────────────────────────────────────────
@router.get("/../../download/{key}")
async def download_file(key: str):
    file_path = UPLOAD_DIR / key
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    return FR(file_path)
    
# ── POST /upload/base64 ────────────────────────────────────────────────────────

class Base64UploadBody(BaseModel):
    data: str  # puede incluir prefijo data:image/...;base64,


@router.post("/base64")
async def upload_base64(body: Base64UploadBody):
    raw = body.data
    ext = "png"

    # Extraer tipo y datos del data URI si viene con prefijo
    if raw.startswith("data:"):
        header, raw = raw.split(",", 1)
        # data:image/jpeg;base64 → jpeg
        try:
            mime = header.split(":")[1].split(";")[0]
            ext = mime.split("/")[1]
        except Exception:
            ext = "png"

    try:
        image_bytes = base64.b64decode(raw)
    except Exception:
        raise HTTPException(status_code=400, detail="base64 inválido")

    if len(image_bytes) > MAX_BYTES:
        raise HTTPException(status_code=413, detail=f"Imagen demasiado grande. Máximo: {settings.MAX_IMAGE_SIZE_MB} MB")

    key = _save_bytes(image_bytes, ext)
    return {"key": key}
