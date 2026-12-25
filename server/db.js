/* ============================================================
   server/db.js — Capa de almacenamiento JSON (sin dependencias nativas)
   Compatible con la API de better-sqlite3 usada por el servidor.
   ============================================================ */
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, 'miarg.db');

function _load() {
  if (!fs.existsSync(DB_PATH)) return { users: [], payments: [] };
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch (_) {
    return { users: [], payments: [] };
  }
}

function _save(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

let store = _load();

function _cleanValues(values) {
  return values.map((v) => (typeof v === 'boolean' ? (v ? 1 : 0) : v));
}

function _rowToDict(row) {
  if (!row) return null;
  const d = { ...row };
  for (const field of ['banned', 'seenGuide', 'requiresPasswordUpdate']) {
    if (field in d) d[field] = Boolean(d[field]);
  }
  return d;
}

const users = {
  findByEmail(email) {
    return _rowToDict(store.users.find((u) => u.email === email));
  },
  findById(id) {
    return _rowToDict(store.users.find((u) => u.id === id));
  },
  findByPasswordToken(token) {
    return _rowToDict(store.users.find((u) => u.passwordUpdateToken === token));
  },
  findByMagicToken(token) {
    return _rowToDict(store.users.find((u) => u.magicToken === token));
  },
  create(data) {
    data = { ...data, id: uuidv4() };
    store.users.push(data);
    _save(store);
    return data;
  },
  update(id, fields) {
    if (!fields || Object.keys(fields).length === 0) return;
    const idx = store.users.findIndex((u) => u.id === id);
    if (idx === -1) return;
    store.users[idx] = { ...store.users[idx], ...fields };
    _save(store);
  },
};

const payments = {
  create(data) {
    data = { ...data, id: uuidv4(), createdAt: new Date().toISOString() };
    store.payments.push(data);
    _save(store);
    return data;
  },
};

module.exports = { store, users, payments };
