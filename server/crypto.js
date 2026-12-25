/* ============================================================
   server/crypto.js — AES-ECB compatible con el frontend (crypto.ts)
   Clave: timerQueue = "-inser-key-here-"
   ============================================================ */
const crypto = require('crypto');

const RAW_KEY = Buffer.from('-inser-key-here-', 'utf8').slice(0, 16);
const AES_KEY = RAW_KEY.length < 16 ? Buffer.concat([RAW_KEY, Buffer.alloc(16 - RAW_KEY.length)]) : RAW_KEY;

function _pkcs7Pad(data) {
  const pad = 16 - (data.length % 16);
  const out = Buffer.alloc(data.length + pad);
  data.copy(out);
  for (let i = data.length; i < out.length; i++) out[i] = pad;
  return out;
}

function _pkcs7Unpad(data) {
  const pad = data[data.length - 1];
  if (pad < 1 || pad > 16) return data;
  return data.slice(0, data.length - pad);
}

function encryptAesEcb(text) {
  const plaintext = Buffer.from(text, 'utf8');
  const padded = _pkcs7Pad(plaintext);
  const cipher = crypto.createCipheriv('aes-128-ecb', AES_KEY, null);
  cipher.setAutoPadding(false);
  const encrypted = Buffer.concat([cipher.update(padded), cipher.final()]);
  return encrypted.toString('base64');
}

function decryptAesEcb(b64) {
  const bytes = Buffer.from(b64, 'base64');
  const decipher = crypto.createDecipheriv('aes-128-ecb', AES_KEY, null);
  decipher.setAutoPadding(false);
  const decrypted = Buffer.concat([decipher.update(bytes), decipher.final()]);
  const unpadded = _pkcs7Unpad(decrypted);
  return unpadded.toString('utf8');
}

module.exports = { encryptAesEcb, decryptAesEcb };
