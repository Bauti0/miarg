/* ============================================================
   api.js — fetchApi con cifrado AES-ECB
   Replica la lógica del bundle main.05f8134d.js
   ============================================================ */
import { encryptAesEcb, decryptAesEcb } from './crypto.js';

const API_BASE = `${window.location.origin}/api`;

/* Rutas que el servidor NO descifra (envían JSON plano) */
const UNENCRYPTED_BODY_PATHS = new Set([
  '/api/logout',
  '/api/removebg',
  '/api/upload/base64',
  '/api/upload/file',
]);

/* Rutas cuyas respuestas el servidor cifra (texto plano base64) */
const ENCRYPT_RESPONSE_PATHS = new Set([
  '/api/auth/signin',
  '/api/auth/signup',
  '/api/auth/update-password',
  '/api/user/update',
  '/api/payment/create',
  '/api/redirect/complete',
]);

function _pathUrl(path) {
  return `${API_BASE}/${path.replace(/^\//, '')}`;
}

function _shouldEncryptRequest(path) {
  return !UNENCRYPTED_BODY_PATHS.includes('/' + path);
}

function _shouldEncryptResponse(path) {
  return ENCRYPT_RESPONSE_PATHS.has('/' + path);
}

export async function fetchApi(path, options = {}, body = null, encrypt = true) {
  const url = _pathUrl(path);
  const headers = { ...(options.headers || {}) };
  let bodyStr = null;

  if (body instanceof FormData) {
    bodyStr = body;
    delete headers['Content-Type'];
  } else if (encrypt && body) {
    bodyStr = await encryptAesEcb(JSON.stringify(body));
    headers['Content-Type'] = 'text/plain';
  } else if (body) {
    bodyStr = JSON.stringify(body);
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
    ...(bodyStr ? { body: bodyStr } : {}),
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (_) {
    /* Respuesta cifrada por el servidor (AES-ECB base64) */
    const dec = await decryptAesEcb(text);
    data = JSON.parse(dec);
  }

  if (!res.ok) {
    const err = new Error(data.message || 'Unknown error');
    err.data = data;
    throw err;
  }
  return data;
}

export { API_BASE };
