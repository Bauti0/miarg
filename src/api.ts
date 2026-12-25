/* ============================================================
   api.ts — fetchApi con cifrado AES-ECB
   Replica la lógica del bundle main.05f8134d.js
   ============================================================ */
import { encryptAesEcb, decryptAesEcb } from './crypto.js';

export const API_BASE = `${window.location.origin}/api`;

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

function _pathUrl(path: string): string {
  return `${API_BASE}/${path.replace(/^\//, '')}`;
}

export interface ApiError extends Error {
  data?: any;
}

export async function fetchApi(
  path: string,
  options: RequestInit = {},
  body: any = null,
  encrypt = true
): Promise<any> {
  const url = _pathUrl(path);
  const headers: Record<string, string> = { ...(options.headers as Record<string, string> || {}) };
  let bodyStr: BodyInit | null = null;
  const doEncrypt = encrypt && !UNENCRYPTED_BODY_PATHS.has('/api/' + path);

  if (body instanceof FormData) {
    bodyStr = body;
    delete headers['Content-Type'];
  } else if (doEncrypt && body) {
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
  let data: any;
  try {
    data = JSON.parse(text);
  } catch (_) {
    /* Respuesta cifrada por el servidor (AES-ECB base64) */
    if (ENCRYPT_RESPONSE_PATHS.has('/api/' + path)) {
      const dec = await decryptAesEcb(text);
      data = JSON.parse(dec);
    } else {
      data = { message: text };
    }
  }

  if (!res.ok) {
    const err = new Error(data.message || 'Unknown error') as ApiError;
    err.data = data;
    throw err;
  }
  return data;
}

/* Helpers tipados para las rutas que usa la app */
export const authApi = {
  signin: (cuit: string, password: string) =>
    fetchApi('auth/signin', { method: 'POST' }, { cuit, password }),
  signup: (data: any) => fetchApi('auth/signup', { method: 'POST' }, data),
  logout: () => fetchApi('auth/logout', { method: 'POST' }, null, false),
  updatePassword: (password: string, token: string, cuit?: string) =>
    fetchApi('auth/update-password', { method: 'POST' }, { password, passwordUpdateToken: token, cuit }),
  verifyToken: (tokenId: string) =>
    fetchApi(`auth/verify-token/${tokenId}`, { method: 'POST' }),
  me: () => fetchApi('auth/me', { method: 'GET' }),
};

export const userApi = {
  update: (fields: any) => fetchApi('user/update', { method: 'PUT' }, fields),
};

export const uploadApi = {
  file: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return fetchApi('upload/file', { method: 'POST' }, fd, false);
  },
  base64: (data: string) => fetchApi('upload/base64', { method: 'POST' }, { data }, false),
};

export const removebgApi = (imageBase64: string) =>
  fetchApi('removebg', { method: 'POST' }, { image_base64: imageBase64 }, false);

export const paymentApi = {
  info: () => fetchApi('payment-info/info', { method: 'GET' }),
  create: (data: any) => fetchApi('payment/create', { method: 'POST' }, data),
  redirectComplete: (trackingId?: string) =>
    fetchApi('redirect/complete', { method: 'POST' }, { trackingId }),
};

export const clientConfigApi = () => fetchApi('clientconfig', { method: 'GET' });
