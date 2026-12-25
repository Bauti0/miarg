/* ============================================================
   crypto.ts — AES-ECB igual que el backend (Node.js crypto)
   Clave: timerQueue = "-inser-key-here-"
   Usa crypto-js (Web Crypto API no soporta AES-ECB para encrypt/decrypt).
   ============================================================ */
import CryptoJS from 'crypto-js';

const RAW_KEY = CryptoJS.enc.Utf8.parse('-inser-key-here-'); // 16 bytes → AES-128

export async function encryptAesEcb(text: string): Promise<string> {
  const encrypted = CryptoJS.AES.encrypt(text, RAW_KEY, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString(); // base64 por defecto
}

export async function decryptAesEcb(b64: string): Promise<string> {
  const decrypted = CryptoJS.AES.decrypt(b64, RAW_KEY, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return decrypted.toString(CryptoJS.enc.Utf8);
}
