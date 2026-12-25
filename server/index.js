/* ============================================================
   server/index.js — Servidor Express/Node.js integrado al frontend
   Puerto: 8000 (coincide con el proxy de Vite en vite.config.ts)
   ============================================================ */
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const { encryptAesEcb, decryptAesEcb } = require('./crypto.js');
const { users, payments } = require('./db.js');
const {
  hashPassword,
  verifyPassword,
  createToken,
  decodeToken,
} = require('./auth_utils.js');

const app = express();
const PORT = parseInt(process.env.PORT || '8000', 10);

// Rutas que el servidor NO descifra (reciben JSON plano)
const UNENCRYPTED_BODY_PATHS = new Set([
  '/api/logout',
  '/api/removebg',
  '/api/upload/base64',
  '/api/upload/file',
]);

// Rutas cuyas respuestas el servidor cifra (texto plano base64)
const ENCRYPT_RESPONSE_PATHS = new Set([
  '/api/auth/signin',
  '/api/auth/signup',
  '/api/auth/update-password',
  '/api/user/update',
  '/api/payment/create',
  '/api/redirect/complete',
]);

// ── CORS (permitir el frontend de Vite en :5173 con cookies) ─────────────────
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

app.use(cookieParser());

// ── Middleware de descifrado de request bodies (AES-ECB) ─────────────────────
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') return next();

  const pathName = req.path;
  const contentType = req.headers['content-type'] || '';

  // Solo descifrar si es POST/PUT, content-type text/plain y no está en la lista blanca
  const shouldDecrypt =
    (req.method === 'POST' || req.method === 'PUT') &&
    contentType.includes('text/plain') &&
    !UNENCRYPTED_BODY_PATHS.has(pathName);

  if (!shouldDecrypt) {
    // JSON plano o FormData: Express ya lo parsea o lo dejamos pasar
    return next();
  }

  // Leer body crudo
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    try {
      const decrypted = decryptAesEcb(body.trim());
      req.body = JSON.parse(decrypted);
      req.headers['content-type'] = 'application/json';
      req.headers['content-length'] = Buffer.byteLength(JSON.stringify(req.body));
      next();
    } catch (e) {
      return res.status(400).json({ message: 'No se pudo descifrar el request' });
    }
  });
});

// ── Rutas de upload ──────────────────────────────────────────────────────────
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.post('/api/upload/base64', (req, res) => {
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    let parsed;
    try {
      parsed = JSON.parse(body);
    } catch (_) {
      return res.status(400).json({ message: 'JSON inválido' });
    }
    const { data } = parsed || {};
    if (!data) return res.status(400).json({ message: 'Falta data' });

    let raw = data;
    let ext = 'png';
    if (raw.startsWith('data:')) {
      const [header, b64] = raw.split(',', 2);
      raw = b64;
      try {
        const mime = header.split(':')[1].split(';')[0];
        ext = mime.split('/')[1];
      } catch (_) {}
    }

    let imageBytes;
    try {
      imageBytes = Buffer.from(raw, 'base64');
    } catch (_) {
      return res.status(400).json({ message: 'base64 inválido' });
    }

    const key = `${uuidv4()}.${ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, key), imageBytes);
    return res.json({ key });
  });
});

app.post('/api/upload/file', (req, res) => {
  // Placeholder: el frontend usa upload/base64 para el registro
  return res.status(400).json({ message: 'Usa /api/upload/base64' });
});

// ── Rutas de auth ────────────────────────────────────────────────────────────

function sendEncrypted(res, status, data) {
  const encrypted = encryptAesEcb(JSON.stringify(data));
  res.status(status).type('text/plain').send(encrypted);
}

function sendPlain(res, status, data) {
  res.status(status).json(data);
}

// POST /api/auth/signup
app.post('/api/auth/signup', (req, res) => {
  const {
    cuit,
    password,
    name,
    surname,
    dni,
    birth,
    sex,
    photoKey,
    signKey,
    address,
    idarg,
    dniIssueDate,
    dniExpirationDate,
    nroTramite,
  } = req.body || {};

  const email = cuit; // el frontend envía cuit como email
  const existing = users.findByEmail(email.toLowerCase());
  if (existing) {
    return sendEncrypted(res, 409, { message: 'Ya existe una cuenta con ese email' });
  }

  const userData = {
    email: email.toLowerCase(),
    passwordHash: hashPassword(password),
    name,
    surname,
    dni,
    birth,
    sex,
    photoKey,
    signKey,
    address,
    idarg: idarg || null,
    dniIssueDate: dniIssueDate || null,
    dniExpirationDate: dniExpirationDate || null,
    nroTramite: nroTramite || null,
    banned: false,
    seenGuide: false,
    requiresPasswordUpdate: false,
    passwordUpdateToken: null,
    createdAt: new Date().toISOString(),
  };

  const user = users.create(userData);
  const token = createToken({ sub: user.id });

  res.cookie('token', token, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 30 * 1000,
    sameSite: 'lax',
    // secure: false (localhost)
  });

  return sendEncrypted(res, 200, { data: _serializeUser(user) });
});

// POST /api/auth/signin
app.post('/api/auth/signin', (req, res) => {
  const { email, password } = req.body || {};
  const user = users.findByEmail(email.toLowerCase());
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return sendEncrypted(res, 401, { message: 'Email o contraseña incorrectos' });
  }

  const token = createToken({ sub: user.id });

  res.cookie('token', token, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 30 * 1000,
    sameSite: 'lax',
  });

  return sendEncrypted(res, 200, { data: _serializeUser(user) });
});

// POST /api/auth/logout
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token', { path: '/' });
  return sendPlain(res, 200, { success: true });
});

// GET /api/auth/me
app.get('/api/auth/me', (req, res) => {
  const token = req.cookies.token;
  if (!token) return sendEncrypted(res, 401, { message: 'No autenticado' });

  const payload = decodeToken(token);
  if (!payload) return sendEncrypted(res, 401, { message: 'Token inválido' });

  const user = users.findById(payload.sub);
  if (!user) return sendEncrypted(res, 404, { message: 'Usuario no encontrado' });

  return sendEncrypted(res, 200, { user: _serializeUser(user) });
});

// POST /api/auth/update-password
app.post('/api/auth/update-password', (req, res) => {
  const { password, passwordUpdateToken, cuit } = req.body || {};
  const email = cuit;
  let user;
  if (email) {
    user = users.findByEmail(email.toLowerCase());
  } else {
    user = users.findByPasswordToken(passwordUpdateToken);
  }
  if (!user) return sendEncrypted(res, 404, { message: 'Usuario no encontrado' });
  if (user.passwordUpdateToken !== passwordUpdateToken) {
    return sendEncrypted(res, 403, { message: 'Token inválido' });
  }
  users.update(user.id, {
    passwordHash: hashPassword(password),
    requiresPasswordUpdate: false,
    passwordUpdateToken: null,
  });
  return sendEncrypted(res, 200, { ok: true });
});

// POST /api/auth/verify-token/:tokenId
app.post('/api/auth/verify-token/:tokenId', (req, res) => {
  const { tokenId } = req.params;
  const user = users.findByMagicToken(tokenId);
  if (!user) return sendEncrypted(res, 404, { message: 'Token inválido o expirado' });

  users.update(user.id, { magicToken: null });
  const token = createToken({ sub: user.id });

  res.cookie('token', token, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 30 * 1000,
    sameSite: 'lax',
  });

  return sendEncrypted(res, 200, { data: _serializeUser(user) });
});

// ── Rutas de usuario ─────────────────────────────────────────────────────────

// PUT /api/user/update
app.put('/api/user/update', (req, res) => {
  const token = req.cookies.token;
  if (!token) return sendEncrypted(res, 401, { message: 'No autenticado' });

  const payload = decodeToken(token);
  if (!payload) return sendEncrypted(res, 401, { message: 'Token inválido' });

  const fieldsToUpdate = {};
  for (const [k, v] of Object.entries(req.body || {})) {
    if (v !== undefined && v !== null) fieldsToUpdate[k] = v;
  }

  if (Object.keys(fieldsToUpdate).length === 0) {
    return sendEncrypted(res, 400, { message: 'No hay campos para actualizar' });
  }

  users.update(payload.sub, fieldsToUpdate);
  return sendEncrypted(res, 200, { ok: true });
});

// ── Rutas de pago / clientconfig (placeholders) ──────────────────────────────

app.get('/api/clientconfig', (_req, res) => {
  return sendPlain(res, 200, { prices: [], paymentCVU: '', paymentAlias: '' });
});

app.post('/api/payment/create', (req, res) => {
  return sendEncrypted(res, 200, { ok: true, id: uuidv4() });
});

app.post('/api/redirect/complete', (req, res) => {
  return sendEncrypted(res, 200, { ok: true });
});

// ── /api/removebg — proxy gratuito a BGNinja (sin API key, 10 img/día por IP) ──
const fetch = require('node-fetch');
const FormData = require('form-data');

app.post('/api/removebg', express.json({ limit: '20mb' }), async (req, res) => {
  const { image_base64 } = req.body || {};
  if (!image_base64) {
    return res.status(400).json({ message: 'Falta image_base64' });
  }

  let raw = image_base64;
  let ext = 'png';
  if (raw.startsWith('data:')) {
    const [header, b64] = raw.split(',', 2);
    raw = b64;
    try {
      ext = header.split(':')[1].split(';')[0].split('/')[1];
    } catch (_) {}
  }

  const imageBuffer = Buffer.from(raw, 'base64');

  const form = new FormData();
  form.append('file', imageBuffer, {
    filename: `upload.${ext}`,
    contentType: `image/${ext}`,
  });

  try {
    const response = await fetch('https://bgninja.com/api/remove', {
      method: 'POST',
      body: form,
      headers: form.getHeaders(),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ message: `Error removebg: ${text}` });
    }

    const resultBuffer = await response.buffer();
    const base64 = resultBuffer.toString('base64');
    return res.json({ data: `data:image/png;base64,${base64}` });
  } catch (err) {
    console.error('removebg proxy error:', err);
    return res.status(502).json({ message: 'Error conectando con servicio de remoción de fondo' });
  }
});

// ── Helper ───────────────────────────────────────────────────────────────────

function _serializeUser(user) {
  const safeFields = [
    'id', 'email', 'name', 'surname', 'dni', 'birth', 'sex',
    'address', 'idarg', 'photoKey', 'signKey', 'banned',
    'seenGuide', 'requiresPasswordUpdate', 'passwordUpdateToken',
    'createdAt', 'dniIssueDate', 'dniExpirationDate', 'nroTramite',
  ];
  const result = {};
  for (const k of safeFields) {
    if (k in user) result[k] = user[k];
  }
  result.fromCity = user.fromCity || user.address || '';
  result.validThrough = user.validThrough || user.dniExpirationDate || '2037-12-31';
  if (user.rejectedCompKey) result.rejectedCompKey = user.rejectedCompKey;
  return result;
}

// ── Servir frontend buildpeado por Vite (producción) ─────────────────────
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// ── Iniciar servidor ─────────────────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor Node.js corriendo en http://0.0.0.0:${PORT}`);
});
