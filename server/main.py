#!/usr/bin/env python3
"""
Backend para bauti.com
"""

import uvicorn
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from config import settings
from middleware import CryptoMiddleware
from routes.removebg import router as removebg_router
from routes.auth import router as auth_router
from routes.user import router as user_router
from routes.upload import router as upload_router
from routes.payment import payment_info_router, payment_router, redirect_router
from routes.clientconfig import router as clientconfig_router
from routes.admin import router as admin_router

# ── App ────────────────────────────────────────────────────────────────────────
app = FastAPI(title="bauti backend", docs_url=None, redoc_url=None)

# ── CORS ───────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_methods=["GET", "POST", "PUT", "OPTIONS"],
    allow_headers=["Content-Type"],
    allow_credentials=True,
)

# ── API routes ─────────────────────────────────────────────────────────────────
app.include_router(removebg_router,     prefix="/api")
app.include_router(auth_router,         prefix="/api")
app.include_router(user_router,         prefix="/api")
app.include_router(upload_router,       prefix="/api")
app.include_router(payment_info_router, prefix="/api")
app.include_router(payment_router,      prefix="/api")
app.include_router(redirect_router,     prefix="/api")
app.include_router(clientconfig_router, prefix="/api")
app.include_router(admin_router)

@app.api_route("/ping", methods=["GET", "HEAD"])
async def ping():
    return {"status": "ok"}

# ── Archivos estáticos ─────────────────────────────────────────────────────────
STATIC_ROOT = Path(settings.STATIC_DIR).resolve()

if (STATIC_ROOT / "static").exists():
    app.mount("/static", StaticFiles(directory=STATIC_ROOT / "static"), name="static")

if (STATIC_ROOT / "icons").exists():
    app.mount("/icons", StaticFiles(directory=STATIC_ROOT / "icons"), name="icons")

# ── Redirigir raíz a /login ────────────────────────────────────
@app.get("/")
async def root():
    return RedirectResponse(url="/login")

# ── Login público (ruta /login) ────────────────────────────────
@app.get("/login")
async def login_page():
    login_path = STATIC_ROOT / "login.html"
    if not login_path.exists():
        return {"error": "login.html no encontrado"}
    return FileResponse(login_path)

# ── SPA fallback ───────────────────────────────────────────────────────────────
@app.get("/{full_path:path}")
async def spa_fallback(request: Request, full_path: str):
    # Interceptar descargas de archivos (evitar que la SPA se trague el path)
    if full_path.startswith("api/download/"):
        key = full_path[len("api/download/"):]
        file_path = Path(settings.UPLOAD_DIR) / key
        if file_path.exists():
            return FileResponse(file_path)
    candidate = STATIC_ROOT / full_path
    if candidate.exists() and candidate.is_file():
        return FileResponse(candidate)
    return FileResponse(STATIC_ROOT / "index.html")

    
# ── Entrypoint ─────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    # CryptoMiddleware se aplica como ASGI puro wrapeando el app completo
    asgi_app = CryptoMiddleware(app)
    uvicorn.run(
        asgi_app,
        host="0.0.0.0",
        port=settings.PORT,
        log_level="info",
    )