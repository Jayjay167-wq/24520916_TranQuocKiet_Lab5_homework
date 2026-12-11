// HW1-T4: 1 user bắn N request POST /signatures song song → chữ ký chỉ +1, còn lại 409
// Dùng: npm run idempotency -- [reelId] [N]
// Token (chọn 1):
//   a) $env:ID_TOKEN="<Firebase ID token>"  (lấy từ trình duyệt đã đăng nhập)
//   b) để trống → script tự tạo user test qua firebase-admin, cần trong .env:
//      FIREBASE_SERVICE_ACCOUNT_PATH + VITE_FIREBASE_API_KEY; xong thì tự xoá user test
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.API_URL ?? 'http://localhost:5000';
const [argId, argN] = process.argv.slice(2);
const N = Number(argN ?? 50);

async function mintTestUserToken() {
  const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  const apiKey = process.env.VITE_FIREBASE_API_KEY;
  if (!keyPath || !apiKey) {
    throw new Error('Cần ID_TOKEN, hoặc FIREBASE_SERVICE_ACCOUNT_PATH + VITE_FIREBASE_API_KEY trong .env');
  }
  // Path trong .env có thể tương đối theo root hoặc theo server/ (server chạy với cwd = server/)
  const keyFile = [resolve(ROOT, keyPath), resolve(ROOT, 'server', keyPath)].find(existsSync);
  if (!keyFile) throw new Error(`Không thấy service account: ${keyPath}`);

  // firebase-admin chỉ cài trong server/node_modules
  const require = createRequire(resolve(ROOT, 'server', 'package.json'));
  const { initializeApp, cert } = require('firebase-admin/app');
  const { getAuth } = require('firebase-admin/auth');
  const app = initializeApp({ credential: cert(JSON.parse(readFileSync(keyFile, 'utf8'))) }, 'idempotency-test');
  const adminAuth = getAuth(app);

  const uid = `idem-test-${Date.now()}`; // user mới mỗi lần chạy → chắc chắn chưa ký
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

const listReels = async () => {
  const res = await fetch(`${BASE}/api/v2/reels`);
  if (!res.ok) throw new Error(`GET reels → HTTP ${res.status}`);
  return res.json();
};
const countOf = (reels, id) => reels.find((r) => r._id === id)?.appealSignatures ?? 0;

const reels = await listReels();
const id = argId ?? reels[0]?._id;
if (!id || !reels.some((r) => r._id === id)) {
  throw new Error('Không có reel — chạy `npm run seed` trong server/ trước (hoặc reelId sai)');
}

const auth = process.env.ID_TOKEN
  ? { idToken: process.env.ID_TOKEN, fresh: false, cleanup: async () => {} }
  : await mintTestUserToken();

try {
  const before = countOf(reels, id);
  console.log(`Reel ${id}: before = ${before}, bắn ${N} POST /signatures song song (cùng 1 user)...`);

  const t0 = performance.now();
  const results = await Promise.allSettled(
    Array.from({ length: N }, () =>
      fetch(`${BASE}/api/v2/reels/${id}/signatures`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${auth.idToken}` },
      }),
    ),
  );
  const ms = Math.round(performance.now() - t0);

  const byStatus = {};
  for (const r of results) {
    const k = r.status === 'fulfilled' ? r.value.status : 'network-error';
    byStatus[k] = (byStatus[k] ?? 0) + 1;
  }
  const created = byStatus[201] ?? 0;
  const conflict = byStatus[409] ?? 0;

  // Thêm 1 request tuần tự sau cùng: vẫn phải 409
  const again = await fetch(`${BASE}/api/v2/reels/${id}/signatures`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${auth.idToken}` },
  });

  const after = countOf(await listReels(), id);
  const delta = after - before;
  console.log(`Trong ${ms}ms · status:`, byStatus, `· request thứ ${N + 1}: ${again.status}`);
  console.log(`after = ${after} · delta = ${delta}`);

  const expectCreated = auth.fresh ? 1 : created; // ID_TOKEN có thể đã ký từ trước → created = 0 cũng hợp lệ
  const pass =
    created === expectCreated && created <= 1 && conflict === N - created && delta === created && again.status === 409;

  if (pass) {
    console.log(`PASS — ${created} chữ ký mới, ${conflict} lần 409, count +${delta}`);
    if (!created) console.warn('Lưu ý: user này đã ký reel này từ trước nên delta = 0. Bỏ ID_TOKEN để test với user mới.');
  } else {
    console.error(`FAIL — mong đợi 1×201 + ${N - 1}×409 và count +1`);
    process.exitCode = 1;
  }
} finally {
  await auth.cleanup();
}
