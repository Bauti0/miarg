/* ============================================================
   server/create-fake-user-curl.js
   Crea una cuenta falsa usando curl.exe para las peticiones HTTP
   y Node.js solo para cifrar/descifrar AES-ECB (protocolo del server).
   ============================================================ */
const { execSync } = require('child_process');
const { encryptAesEcb, decryptAesEcb } = require('./crypto.js');

const BASE = 'http://localhost:8000';

function curl(path, body = null, contentType = 'application/json') {
  const args = [
    '-sS', '--max-time', '10',
    '-X', 'POST',
    path.startsWith('http') ? path : `${BASE}${path}`,
    '-H', `Content-Type: ${contentType}`,
  ];
  if (body !== null) {
    args.push('-d', body);
  }
  return execSync(`curl.exe ${args.map((a) => `"${a.replace(/"/g, '\\"')}"`).join(' ')}`, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).toString().trim();
}

function uploadBase64(dataUrl) {
  const res = JSON.parse(curl('/api/upload/base64', JSON.stringify({ data: dataUrl })));
  if (!res.key) throw new Error('Upload falló: ' + JSON.stringify(res));
  return res.key;
}

const tinyPng =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const user = {
  cuit: '20999999999',        // se usa como email
  password: 'ClaveSegura123!',
  name: 'Juan',
  surname: 'Pérez García',
  dni: '12345678',
  birth: '15/03/1985',
  sex: 'Masculino',
  address: 'Av. Siempre Viva 123, CABA',
  idarg: '006123456789012',
  dniIssueDate: '15/03/2010',
  dniExpirationDate: '15/03/2035',
  nroTramite: '006123456789012',
};

(async () => {
  try {
    console.log('1) Subiendo foto de perfil...');
    const photoKey = uploadBase64(tinyPng);
    console.log('   photoKey =', photoKey);

    console.log('2) Subiendo firma...');
    const signKey = uploadBase64(tinyPng);
    console.log('   signKey  =', signKey);

    const signupBody = {
      ...user,
      photoKey,
      signKey,
    };

    console.log('3) Enviando registro (body cifrado AES-ECB) via curl...');
    const encrypted = encryptAesEcb(JSON.stringify(signupBody));
    const signupRes = curl('/api/auth/signup', encrypted, 'text/plain');

    let decrypted;
    try {
      decrypted = decryptAesEcb(signupRes);
    } catch (e) {
      console.log('   Respuesta cruda del server:', signupRes);
      throw new Error('No se pudo descifrar la respuesta del registro');
    }
    const parsed = JSON.parse(decrypted);

    console.log('   Respuesta:', JSON.stringify(parsed, null, 2));

    if (parsed.message && parsed.message.includes('Ya existe')) {
      console.log('\nLa cuenta ya existia (cuit/email duplicado). Probando login...');
    }

    console.log('\n4) Verificando login (signin) via curl...');
    const signinBody = { email: user.cuit, password: user.password };
    const encSignin = encryptAesEcb(JSON.stringify(signinBody));
    const signinRes = curl('/api/auth/signin', encSignin, 'text/plain');
    const decSignin = decryptAesEcb(signinRes);
    console.log('   Login:', decSignin);

    console.log('\nCUENTA FALSA CREADA/VERIFICADA OK');
  } catch (err) {
    console.error('ERROR:', err.message);
    process.exit(1);
  }
})();
