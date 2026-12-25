const http = require('http');
const { encryptAesEcb, decryptAesEcb } = require('./crypto.js');

function request(path, body, isEncrypted = false) {
  return new Promise((resolve, reject) => {
    let bodyStr = body;
    const headers = {};
    if (isEncrypted && body) {
      bodyStr = encryptAesEcb(JSON.stringify(body));
      headers['Content-Type'] = 'text/plain';
    } else if (body) {
      bodyStr = JSON.stringify(body);
      headers['Content-Type'] = 'application/json';
    }
    headers['Content-Length'] = Buffer.byteLength(bodyStr || '');
    const options = {
      hostname: 'localhost',
      port: 8000,
      path,
      method: 'POST',
      headers,
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, body: data, headers: res.headers }));
    });
    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

const tinyPng =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

(async () => {
  try {
    const photoRes = await request('/api/upload/base64', { data: tinyPng }, false);
    const photoKey = JSON.parse(photoRes.body).key;
    console.log('photoKey:', photoKey);

    const signRes = await request('/api/upload/base64', { data: tinyPng }, false);
    const signKey = JSON.parse(signRes.body).key;
    console.log('signKey:', signKey);

    const signupRes = await request(
      '/api/auth/signup',
      {
        cuit: '20987654321',
        password: 'password123',
        name: 'Juan',
        surname: 'Pérez García',
        dni: '12345678',
        birth: '1/1/1990',
        sex: 'Masculino',
        photoKey,
        signKey,
        address: 'Calle Falsa 123, CABA',
        idarg: '006123456789012',
        dniIssueDate: '1/1/2020',
        dniExpirationDate: '1/1/2035',
        nroTramite: '006123456789012',
      },
      true
    );

    console.log('Signup status:', signupRes.status);
    console.log('Signup raw:', signupRes.body);

    try {
      const decrypted = decryptAesEcb(signupRes.body);
      console.log('Signup decrypted:', decrypted);
    } catch (e) {
      console.log('No se pudo descifrar:', e.message);
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
})();
