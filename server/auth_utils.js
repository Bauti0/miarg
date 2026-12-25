/* ============================================================
   server/auth_utils.js — JWT, hashing de contraseñas
   ============================================================ */
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const JWT_SECRET = process.env.JWT_SECRET || 'cambia-esto-en-produccion';
const JWT_ALGORITHM = 'HS256';
const JWT_EXPIRE_DAYS = 30;

function hashPassword(plain) {
  return bcrypt.hashSync(plain, 10);
}

function verifyPassword(plain, hashed) {
  try {
    return bcrypt.compareSync(plain, hashed);
  } catch (_) {
    return false;
  }
}

function createToken(payload) {
  return jwt.sign(
    { ...payload, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * JWT_EXPIRE_DAYS },
    JWT_SECRET,
    { algorithm: JWT_ALGORITHM }
  );
}

function decodeToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET, { algorithms: [JWT_ALGORITHM] });
  } catch (_) {
    return null;
  }
}

module.exports = { hashPassword, verifyPassword, createToken, decodeToken };
