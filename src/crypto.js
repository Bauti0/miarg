/* ============================================================
   crypto.js — AES-ECB igual que el frontend original
   Clave: timerQueue = "-inser-key-here-"
   Usa Web Crypto API (disponible en navegadores modernos).
   ============================================================ */

const RAW_KEY = new TextEncoder().encode('-inser-key-here-').slice(0, 16);

let _keyPromise = null;
function _getKey() {
  if (!_keyPromise) {
    _keyPromise = crypto.subtle.importKey(
      'raw', RAW_KEY, { name: 'AES-ECB' }, false, ['encrypt', 'decrypt']
    );
  }
  return _keyPromise;
}

function _pkcs7Pad(data) {
  const pad = 16 - (data.length % 16);
  const out = new Uint8Array(data.length + pad);
  out.set(data);
  for (let i = data.length; i < out.length; i++) out[i] = pad;
  return out;
}

function _pkcs7Unpad(data) {
  const pad = data[data.length - 1];
  if (pad < 1 || pad > 16) return data;
  return data.slice(0, data.length - pad);
}

function _b64Encode(bytes) {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function _b64Decode(str) {
  const binary = atob(str);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

/* Cifra un string plano y devuelve base64 (AES-ECB + PKCS7) */
export async function encryptAesEcb(text) {
  const key = await _getKey();
  const data = new TextEncoder().encode(text);
  const padded = _pkcs7Pad(data);
  const enc = await crypto.subtle.encrypt({ name: 'AES-ECB' }, key, padded);
  return _b64Encode(new Uint8Array(enc));
}

/* Descifra base64 AES-ECB y devuelve el string plano */
export async function decryptAesEcb(b64) {
  const key = await _getKey();
  const bytes = _b64Decode(b64);
  const dec = await crypto.subtle.decrypt({ name: 'AES-ECB' }, key, bytes);
  const unpadded = _pkcs7Unpad(new Uint8Array(dec));
  return new TextDecoder().decode(unpadded);
}
