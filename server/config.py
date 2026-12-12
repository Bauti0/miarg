"""
Configuración central — lee desde variables de entorno o archivo .env
"""

import json
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Servidor
    PORT: int = 80
    DEV_MODE: bool = False
    STATIC_DIR: str = ".."           # relativo a server/, apunta a Pagina/
    UPLOAD_DIR: str = "../uploads"   # donde se guardan las imágenes subidas

    # JWT
    JWT_SECRET: str = "cambia-esto-en-produccion"

    # remove.bg
    REMOVEBG_API_KEY: str = ""
    REMOVEBG_URL: str = "https://api.remove.bg/v1.0/removebg"

    # Límites
    MAX_IMAGE_SIZE_MB: float = 10.0

    # CORS
    CORS_ORIGINS: List[str] = ["*"]

    # Datos de pago (CVU / alias para mostrar al usuario)
    PAYMENT_CVU: str = ""
    PAYMENT_ALIAS: str = ""

    # Número de WhatsApp / bot
    BOT_NUMBER: str = ""

    # Precios — JSON array de planes
    # Ejemplo: '[{"title":"DEFAULT","text":{"text":"Plan mensual"},"amount":1,"type":"months"}]'
    PRICES_JSON: str = "[]"

    @property
    def PRICES(self) -> list:
        return json.loads(self.PRICES_JSON)

    model_config = {"env_file": "../.env", "env_file_encoding": "utf-8"}


settings = Settings()

if not settings.REMOVEBG_API_KEY:
    import sys
    print("ERROR: REMOVEBG_API_KEY no está configurada en .env")
    sys.exit(1)
