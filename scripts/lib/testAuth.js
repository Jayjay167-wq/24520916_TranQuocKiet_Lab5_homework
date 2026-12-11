// Lấy Firebase ID token cho script test (race-test, idempotency-test):
//   a) $env:ID_TOKEN="<token>"  → dùng luôn
//   b) không có → tạo user test qua firebase-admin + signInWithCustomToken, xong tự xoá
//      cần VITE_FIREBASE_API_KEY và service account (FIREBASE_SERVICE_ACCOUNT_JSON hoặc file)
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadServiceAccount } from '../../server/lib/serviceAccount.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

async function mintTestUserToken(prefix) {
  const apiKey = process.env.VITE_FIREBASE_API_KEY;
  if (!apiKey) throw new Error('Cần ID_TOKEN, hoặc VITE_FIREBASE_API_KEY + service account trong .env');
  const { credential } = loadServiceAccount();

  // firebase-admin chỉ cài trong server/node_modules
  const require = createRequire(resolve(ROOT, 'server', 'package.json'));
  const { initializeApp, cert } = require('firebase-admin/app');
  const { getAuth } = require('firebase-admin/auth');
  const app = initializeApp({ credential: cert(credential) }, `${prefix}-${Date.now()}`);
  const adminAuth = getAuth(app);

  const uid = `${prefix}-${Date.now()}`; // user mới mỗi lần chạy
  const customToken = await adminAuth.createCustomToken(uid);
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: customToken, returnSecureToken: true }),
  });
  if (!res.ok) throw new Error(`signInWithCustomToken → HTTP ${res.status}: ${await res.text()}`);
  const { idToken } = await res.json();
  return { idToken, fresh: true, cleanup: () => adminAuth.deleteUser(uid).catch(() => {}) };
}

export async function getTestAuth(prefix = 'script-test') {
  if (process.env.ID_TOKEN) return { idToken: process.env.ID_TOKEN, fresh: false, cleanup: async () => {} };
  return mintTestUserToken(prefix);
}
