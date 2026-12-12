"""
Panel de administración — rutas:
  GET  /admindash                  → sirve el HTML del panel
  POST /api/admin/login            → autenticación del admin
  POST /api/admin/logout           → cierra sesión admin
  GET  /api/admin/me               → verifica sesión activa
  GET  /api/admin/users            → lista todos los usuarios
  GET  /api/admin/users/{id}       → usuario por ID
  PUT  /api/admin/users/{id}       → actualizar campos de un usuario
  DELETE /api/admin/users/{id}     → eliminar usuario
  GET  /api/admin/payments         → lista todos los pagos
  GET  /api/admin/stats            → estadísticas generales
  GET  /api/admin/file/{key}       → sirve un archivo de uploads
  POST /api/admin/users/{id}/photo → reemplaza foto (multipart)
  DELETE /api/admin/users/{id}/photo → elimina foto
  DELETE /api/admin/users/{id}/sign  → elimina firma
"""

import sqlite3
import uuid
import base64
import logging
from pathlib import Path
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Request, Response, UploadFile, File, Cookie
from fastapi.responses import FileResponse, HTMLResponse
from pydantic import BaseModel
from typing import Optional

from config import settings
from auth_utils import hash_password

logger = logging.getLogger(__name__)

router = APIRouter()

# ── Constantes ────────────────────────────────────────────────────────────────
ADMIN_USER = "admin"
ADMIN_PASS = "admin"
ADMIN_COOKIE = "admin_session"
ADMIN_TOKEN = "adminsession2024bauti"  # token fijo simple para la cookie

DB_PATH = Path("miarg.db")
UPLOAD_DIR = Path(settings.UPLOAD_DIR)

ALLOWED_MIME = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_BYTES = int(settings.MAX_IMAGE_SIZE_MB * 1024 * 1024)


# ── DB helpers (directo a SQLite, sin pasar por db.py) ───────────────────────
def _conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _all_users():
    with _conn() as c:
        rows = c.execute("SELECT * FROM users ORDER BY createdAt DESC").fetchall()
        return [dict(r) for r in rows]


def _user_by_id(uid: str):
    with _conn() as c:
        row = c.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
        return dict(row) if row else None


def _update_user(uid: str, fields: dict):
    if not fields:
        return
    set_clause = ", ".join(f"{k} = ?" for k in fields)
    vals = list(fields.values()) + [uid]
    with _conn() as c:
        c.execute(f"UPDATE users SET {set_clause} WHERE id = ?", vals)
        c.commit()


def _delete_user(uid: str):
    with _conn() as c:
        c.execute("DELETE FROM users WHERE id = ?", (uid,))
        c.commit()


def _all_payments():
    with _conn() as c:
        rows = c.execute("SELECT * FROM payments ORDER BY createdAt DESC").fetchall()
        return [dict(r) for r in rows]


# ── Auth guard ─────────────────────────────────────────────────────────────────
def _require_admin(request: Request):
    token = request.cookies.get(ADMIN_COOKIE)
    if token != ADMIN_TOKEN:
        raise HTTPException(status_code=401, detail="No autorizado")


# ── LOGIN / LOGOUT ─────────────────────────────────────────────────────────────
class LoginBody(BaseModel):
    username: str
    password: str


@router.post("/api/admin/login")
async def admin_login(body: LoginBody, response: Response):
    if body.username != ADMIN_USER or body.password != ADMIN_PASS:
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")
    response.set_cookie(
        ADMIN_COOKIE, ADMIN_TOKEN,
        httponly=True, max_age=60 * 60 * 8, path="/"
    )
    return {"ok": True}


@router.post("/api/admin/logout")
async def admin_logout(response: Response):
    response.delete_cookie(ADMIN_COOKIE, path="/")
    return {"ok": True}


@router.get("/api/admin/me")
async def admin_me(request: Request):
    _require_admin(request)
    return {"ok": True, "user": "admin"}


# ── STATS ─────────────────────────────────────────────────────────────────────
@router.get("/api/admin/stats")
async def admin_stats(request: Request):
    _require_admin(request)
    users = _all_users()
    payments = _all_payments()
    banned = sum(1 for u in users if u.get("banned"))
    return {
        "totalUsers": len(users),
        "activeUsers": len(users) - banned,
        "bannedUsers": banned,
        "totalPayments": len(payments),
    }


# ── USERS ─────────────────────────────────────────────────────────────────────
@router.get("/api/admin/users")
async def admin_users(request: Request):
    _require_admin(request)
    users = _all_users()
    # Quitar passwordHash de la lista
    for u in users:
        u.pop("passwordHash", None)
        u.pop("magicToken", None)
        u.pop("passwordUpdateToken", None)
    return {"users": users}


@router.get("/api/admin/users/{uid}")
async def admin_user(uid: str, request: Request):
    _require_admin(request)
    u = _user_by_id(uid)
    if not u:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    u.pop("passwordHash", None)
    u.pop("magicToken", None)
    u.pop("passwordUpdateToken", None)
    return {"user": u}


class UserUpdateBody(BaseModel):
    name: Optional[str] = None
    surname: Optional[str] = None
    email: Optional[str] = None
    dni: Optional[str] = None
    birth: Optional[str] = None
    sex: Optional[str] = None
    address: Optional[str] = None
    banned: Optional[bool] = None
    seenGuide: Optional[bool] = None
    requiresPasswordUpdate: Optional[bool] = None
    password: Optional[str] = None  # si se manda, se hashea


class UserCreateBody(BaseModel):
    email: str
    password: str
    name: str
    surname: str
    dni: str
    birth: str
    sex: str
    address: Optional[str] = ""
    banned: Optional[bool] = False


@router.post("/api/admin/users")
async def admin_create_user(body: UserCreateBody, request: Request):
    _require_admin(request)
    # Verificar email único
    with _conn() as c:
        existing = c.execute("SELECT id FROM users WHERE email = ?", (body.email.lower(),)).fetchone()
    if existing:
        raise HTTPException(status_code=409, detail="Ya existe un usuario con ese email")

    uid = uuid.uuid4().hex
    now = datetime.now(timezone.utc).isoformat()
    data = {
        "id": uid,
        "email": body.email.lower().strip(),
        "passwordHash": hash_password(body.password),
        "name": body.name.strip(),
        "surname": body.surname.strip(),
        "dni": body.dni.strip(),
        "birth": body.birth.strip(),
        "sex": body.sex,
        "address": (body.address or "").strip(),
        "banned": int(body.banned or False),
        "seenGuide": 0,
        "requiresPasswordUpdate": 0,
        "createdAt": now,
    }
    cols = ", ".join(data.keys())
    placeholders = ", ".join(["?"] * len(data))
    with _conn() as c:
        c.execute(f"INSERT INTO users ({cols}) VALUES ({placeholders})", list(data.values()))
        c.commit()

    data.pop("passwordHash")
    data["banned"] = bool(data["banned"])
    data["seenGuide"] = False
    data["requiresPasswordUpdate"] = False
    return {"ok": True, "user": data}


@router.put("/api/admin/users/{uid}")
async def admin_update_user(uid: str, body: UserUpdateBody, request: Request):
    _require_admin(request)
    u = _user_by_id(uid)
    if not u:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    fields = {k: v for k, v in body.model_dump().items()
              if v is not None and k != "password"}
    # Convertir bool a int para SQLite
    for k in ("banned", "seenGuide", "requiresPasswordUpdate"):
        if k in fields:
            fields[k] = int(fields[k])

    if body.password:
        fields["passwordHash"] = hash_password(body.password)

    _update_user(uid, fields)
    return {"ok": True}


@router.delete("/api/admin/users/{uid}")
async def admin_delete_user(uid: str, request: Request):
    _require_admin(request)
    u = _user_by_id(uid)
    if not u:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    # Eliminar archivos asociados
    for key_field in ("photoKey", "signKey", "rejectedCompKey"):
        key = u.get(key_field)
        if key:
            f = UPLOAD_DIR / key
            if f.exists():
                f.unlink(missing_ok=True)
    _delete_user(uid)
    return {"ok": True}


# ── FILES ─────────────────────────────────────────────────────────────────────
@router.get("/api/admin/file/{key}")
async def admin_file(key: str, request: Request):
    _require_admin(request)
    # Sanitizar: solo nombre de archivo, sin path traversal
    key = Path(key).name
    f = UPLOAD_DIR / key
    if not f.exists():
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    return FileResponse(f)


@router.post("/api/admin/users/{uid}/photo")
async def admin_replace_photo(uid: str, request: Request, file: UploadFile = File(...)):
    _require_admin(request)
    u = _user_by_id(uid)
    if not u:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    if file.content_type not in ALLOWED_MIME:
        raise HTTPException(status_code=400, detail="Tipo no permitido")
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="Archivo muy grande")

    # Borrar foto anterior
    old = u.get("photoKey")
    if old:
        (UPLOAD_DIR / old).unlink(missing_ok=True)

    ext = (file.filename or "img.png").rsplit(".", 1)[-1].lower()
    new_key = f"{uuid.uuid4().hex}.{ext}"
    (UPLOAD_DIR / new_key).write_bytes(data)
    _update_user(uid, {"photoKey": new_key})
    return {"ok": True, "photoKey": new_key}


@router.delete("/api/admin/users/{uid}/photo")
async def admin_delete_photo(uid: str, request: Request):
    _require_admin(request)
    u = _user_by_id(uid)
    if not u:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    key = u.get("photoKey")
    if key:
        (UPLOAD_DIR / key).unlink(missing_ok=True)
        _update_user(uid, {"photoKey": None})
    return {"ok": True}


@router.delete("/api/admin/users/{uid}/sign")
async def admin_delete_sign(uid: str, request: Request):
    _require_admin(request)
    u = _user_by_id(uid)
    if not u:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    key = u.get("signKey")
    if key:
        (UPLOAD_DIR / key).unlink(missing_ok=True)
        _update_user(uid, {"signKey": None})
    return {"ok": True}


# ── PAYMENTS ──────────────────────────────────────────────────────────────────
@router.get("/api/admin/payments")
async def admin_payments(request: Request):
    _require_admin(request)
    return {"payments": _all_payments()}


# ── SQL CONSOLE ───────────────────────────────────────────────────────────────
class SQLBody(BaseModel):
    query: str


@router.post("/api/admin/sql")
async def admin_sql(body: SQLBody, request: Request):
    _require_admin(request)
    q = body.query.strip()
    if not q:
        raise HTTPException(status_code=400, detail="Query vacía")

    # Bloquear operaciones peligrosas
    upper = q.upper()
    FORBIDDEN = ["DROP TABLE", "DROP DATABASE", "TRUNCATE", "DELETE FROM sqlite_master",
                 "ATTACH", "DETACH", "PRAGMA key", "PRAGMA wal"]
    for f in FORBIDDEN:
        if f in upper:
            raise HTTPException(status_code=403, detail=f"Operación no permitida: {f}")

    try:
        with _conn() as conn:
            cur = conn.execute(q)
            conn.commit()
            if cur.description:
                cols = [d[0] for d in cur.description]
                rows = [dict(zip(cols, row)) for row in cur.fetchall()]
                return {"rows": rows, "affected": cur.rowcount}
            else:
                return {"rows": None, "affected": cur.rowcount}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# ── SERVE DASHBOARD HTML ──────────────────────────────────────────────────────
DASHBOARD_PATH = Path(settings.STATIC_DIR) / "admindash.html"

@router.get("/admindash", response_class=HTMLResponse)
async def serve_admin_dash():
    if not DASHBOARD_PATH.exists():
        raise HTTPException(status_code=404, detail="Dashboard HTML no encontrado")
    return HTMLResponse(content=DASHBOARD_PATH.read_text(encoding="utf-8"))
