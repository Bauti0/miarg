"""
Ruta de configuración pública:
  GET /api/clientconfig   — precios y configuración del bot (sin autenticación)
"""

from fastapi import APIRouter
from config import settings

router = APIRouter()


@router.get("/clientconfig")
async def client_config():
    """
    Devuelve la configuración pública que el frontend necesita al cargar.
    El frontend itera sobre prices[] y espera objetos con al menos:
      { title, text: { text }, amount, type }
    Ajustá los precios según tu lógica real (podés leerlos de DB también).
    """
    return {
        "botNumber": settings.BOT_NUMBER,
        "prices": settings.PRICES,  # lista de planes — ver config.py
        "free": False,              # Si es True, el frontend omite chequeos de ciudad/vencimiento
        "opened": True,             # Si es True, se considera que el sitio está "abierto / activo"
    }
