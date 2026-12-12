"""
Capa de base de datos.

Este archivo es un STUB — reemplazalo con tu implementación real
(SQLite, PostgreSQL, MongoDB, etc).

La interfaz que usan las rutas es:
  db.users.find_by_email(email)          → dict | None
  db.users.find_by_id(id)                → dict | None
  db.users.find_by_password_token(token) → dict | None
  db.users.find_by_magic_token(token)    → dict | None
  db.users.create(data)                  → dict (con "id")
  db.users.update(id, fields)            → None

  db.payments.create(data)               → dict (con "id")

Implementación de ejemplo con SQLite (sirve para empezar):
"""

import sqlite3
import uuid
import json
from pathlib import Path

DB_PATH = Path("miarg.db")


def _get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _init_db():
    with _get_conn() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                passwordHash TEXT NOT NULL,
                name TEXT,
                surname TEXT,
                dni TEXT,
                birth TEXT,
                sex TEXT,
                photoKey TEXT,
                signKey TEXT,
                address TEXT,
                idarg TEXT,
                dniIssueDate TEXT,
                dniExpirationDate TEXT,
                nroTramite TEXT,
                banned INTEGER DEFAULT 0,
                seenGuide INTEGER DEFAULT 0,
                requiresPasswordUpdate INTEGER DEFAULT 0,
                passwordUpdateToken TEXT,
                magicToken TEXT,
                rejectedCompKey TEXT,
                createdAt TEXT
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS payments (
                id TEXT PRIMARY KEY,
                userId TEXT,
                imageKey TEXT,
                clientName TEXT,
                clientDni TEXT,
                amount INTEGER,
                phoneNumber TEXT,
                status TEXT,
                createdAt TEXT
            )
        """)
        conn.commit()


_init_db()


def _migrate():
    with _get_conn() as conn:
        for sql in [
            "ALTER TABLE users ADD COLUMN oldDniBg INTEGER DEFAULT 0",
            "ALTER TABLE users ADD COLUMN dataPosition TEXT",
        ]:
            try:
                conn.execute(sql)
            except sqlite3.OperationalError:
                pass
        conn.commit()


_migrate()


def _row_to_dict(row) -> dict | None:
    if row is None:
        return None
    d = dict(row)
    # Convertir enteros SQLite a bool para campos booleanos
    for field in ("banned", "seenGuide", "requiresPasswordUpdate", "oldDniBg"):
        if field in d:
            d[field] = bool(d[field])
    return d


class UserRepo:
    def find_by_email(self, email: str):
        with _get_conn() as conn:
            row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
            return _row_to_dict(row)

    def find_by_id(self, user_id: str):
        with _get_conn() as conn:
            row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
            return _row_to_dict(row)

    def find_by_password_token(self, token: str):
        with _get_conn() as conn:
            row = conn.execute("SELECT * FROM users WHERE passwordUpdateToken = ?", (token,)).fetchone()
            return _row_to_dict(row)

    def find_by_magic_token(self, token: str):
        with _get_conn() as conn:
            row = conn.execute("SELECT * FROM users WHERE magicToken = ?", (token,)).fetchone()
            return _row_to_dict(row)

    def create(self, data: dict) -> dict:
        data = data.copy()
        data["id"] = uuid.uuid4().hex
        columns = ", ".join(data.keys())
        placeholders = ", ".join(["?"] * len(data))
        values = list(data.values())
        with _get_conn() as conn:
            conn.execute(f"INSERT INTO users ({columns}) VALUES ({placeholders})", values)
            conn.commit()
        return data

    def update(self, user_id: str, fields: dict):
        if not fields:
            return
        set_clause = ", ".join(f"{k} = ?" for k in fields)
        values = list(fields.values()) + [user_id]
        with _get_conn() as conn:
            conn.execute(f"UPDATE users SET {set_clause} WHERE id = ?", values)
            conn.commit()


class PaymentRepo:
    def create(self, data: dict) -> dict:
        from datetime import datetime, timezone
        data = data.copy()
        data["id"] = uuid.uuid4().hex
        data.setdefault("createdAt", datetime.now(timezone.utc).isoformat())
        columns = ", ".join(data.keys())
        placeholders = ", ".join(["?"] * len(data))
        with _get_conn() as conn:
            conn.execute(f"INSERT INTO payments ({columns}) VALUES ({placeholders})", list(data.values()))
            conn.commit()
        return data


class DB:
    users = UserRepo()
    payments = PaymentRepo()


db = DB()
