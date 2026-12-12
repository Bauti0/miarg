"""
Cifrado AES-ECB con la misma lógica que el frontend (node-forge).
Clave: timerQueue = "-inser-key-here-"
"""

import base64
import json
from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad

# Misma clave que el frontend: timerQueue = "-inser-key-here-"
# node-forge usa la clave como UTF-8 bytes y la trunca/padea a 16 bytes
_RAW_KEY = b"-inser-key-here-"
AES_KEY = _RAW_KEY[:16].ljust(16, b"\x00")  # exactamente 16 bytes


def encrypt(data: dict) -> str:
    plaintext = json.dumps(data, ensure_ascii=False).encode("utf-8")
    cipher = AES.new(AES_KEY, AES.MODE_ECB)
    encrypted = cipher.encrypt(pad(plaintext, AES.block_size))
    result = base64.b64encode(encrypted).decode("ascii")
    return result


def decrypt(ciphertext_b64: str) -> dict:
    """Descifra un string base64 AES-ECB y devuelve el dict JSON original."""
    encrypted = base64.b64decode(ciphertext_b64)
    cipher = AES.new(AES_KEY, AES.MODE_ECB)
    decrypted = cipher.decrypt(encrypted)
    plaintext = unpad(decrypted, AES.block_size)
    return json.loads(plaintext.decode("utf-8"))
