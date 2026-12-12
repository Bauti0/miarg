"""
Middleware de cifrado AES-ECB implementado como ASGI puro
(evita el bug de BaseHTTPMiddleware que consume el body).
"""

import json
import logging
from crypto_utils import decrypt, encrypt

logger = logging.getLogger(__name__)

UNENCRYPTED_BODY_PATHS = {
    "/api/logout",
    "/api/removebg",
    "/api/upload/base64",
    "/api/upload/file",
}

ENCRYPT_RESPONSE_PATHS = {
    "/api/auth/signin",
    "/api/auth/signup",
    "/api/auth/update-password",
    "/api/user/update",
    "/api/payment/create",
    "/api/redirect/complete",
}


class CryptoMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        path = scope.get("path", "")
        method = scope.get("method", "")
        headers = dict(scope.get("headers", []))
        content_type = headers.get(b"content-type", b"").decode()

        # Las rutas de admin mandan/reciben JSON plano — saltar cifrado completamente
        if path.startswith("/api/admin") or path.startswith("/admindash"):
            await self.app(scope, receive, send)
            return

        should_decrypt = (
            "text/plain" in content_type
            and method in ("POST", "PUT", "PATCH")
            and path not in UNENCRYPTED_BODY_PATHS
        )

        if should_decrypt:
            # Leer body completo
            body = b""
            more_body = True
            while more_body:
                chunk = await receive()
                body += chunk.get("body", b"")
                more_body = chunk.get("more_body", False)

            # Descifrar
            try:
                decrypted = decrypt(body.decode("ascii").strip())
                new_body = json.dumps(decrypted).encode("utf-8")
            except Exception as e:
                logger.error("Error descifrando: %s", e)
                await send({
                    "type": "http.response.start",
                    "status": 400,
                    "headers": [[b"content-type", b"application/json"]],
                })
                await send({
                    "type": "http.response.body",
                    "body": json.dumps({"message": "No se pudo descifrar el request"}).encode(),
                })
                return

            # Reemplazar headers content-type y content-length
            new_headers = [
                (k, v) for k, v in scope["headers"]
                if k.lower() not in (b"content-type", b"content-length")
            ]
            new_headers.append((b"content-type", b"application/json"))
            new_headers.append((b"content-length", str(len(new_body)).encode()))
            scope = dict(scope)
            scope["headers"] = new_headers

            # receive() que devuelve el body desencriptado
            body_sent = False
            async def receive_new():
                nonlocal body_sent
                if not body_sent:
                    body_sent = True
                    return {"type": "http.request", "body": new_body, "more_body": False}
                return {"type": "http.disconnect"}

            receive = receive_new

        # Capturar respuesta para cifrarla si corresponde
        if path in ENCRYPT_RESPONSE_PATHS:
            response_started = {}
            response_body = []

            async def send_capture(message):
                if message["type"] == "http.response.start":
                    response_started["status"] = message["status"]
                    response_started["headers"] = message.get("headers", [])
                elif message["type"] == "http.response.body":
                    response_body.append(message.get("body", b""))

            await self.app(scope, receive, send_capture)

            status = response_started.get("status", 200)
            full_body = b"".join(response_body)

            if status == 200:
                try:
                    data = json.loads(full_body)
                    encrypted = encrypt(data).encode("ascii")
                    # Conservar TODOS los headers originales (especialmente set-cookie)
                    # solo reemplazar content-type y content-length
                    orig_headers = [
                        h for h in response_started.get("headers", [])
                        if h[0].lower() not in (b"content-type", b"content-length")
                    ]
                    orig_headers.append([b"content-type", b"text/plain"])
                    orig_headers.append([b"content-length", str(len(encrypted)).encode()])
                    await send({
                        "type": "http.response.start",
                        "status": 200,
                        "headers": orig_headers,
                    })
                    await send({"type": "http.response.body", "body": encrypted})
                    return
                except Exception as e:
                    logger.error("Error cifrando respuesta: %s", e)

            # Si no se pudo cifrar o status != 200, devolver tal cual
            orig_headers = [
                h for h in response_started.get("headers", [])
                if h[0].lower() != b"content-length"
            ]
            orig_headers.append([b"content-length", str(len(full_body)).encode()])
            await send({"type": "http.response.start", "status": status, "headers": orig_headers})
            await send({"type": "http.response.body", "body": full_body})
            return

        await self.app(scope, receive, send)