// Firebase service account: ưu tiên env FIREBASE_SERVICE_ACCOUNT_JSON (deploy: Render),
// fallback file (local): FIREBASE_SERVICE_ACCOUNT_PATH hoặc server/serviceAccount.json.
// Không bao giờ đưa nội dung key vào message lỗi / log.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SERVER_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REQUIRED = ['project_id', 'client_email', 'private_key'];

export function parseServiceAccount(raw, label = 'service account') {
  let text = String(raw ?? '').trim();
  // Cho phép dán dạng base64 (tránh lỗi xuống dòng khi copy vào dashboard)
  if (text && !text.startsWith('{')) text = Buffer.from(text, 'base64').toString('utf8').trim();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`${label} không phải JSON hợp lệ`); // không kèm err.message: V8 có thể in một đoạn nội dung key
  }
  const missing = REQUIRED.filter((k) => typeof json?.[k] !== 'string' || !json[k]);
  if (missing.length) throw new Error(`${label} thiếu field: ${missing.join(', ')}`);
  // Một số dashboard lưu "\\n" dạng literal → đổi về xuống dòng thật cho PEM
  json.private_key = json.private_key.replace(/\\n/g, '\n');
  return json;
}

export function loadServiceAccount({
  env = process.env,
  exists = existsSync,
  read = (p) => readFileSync(p, 'utf8'),
  serverDir = SERVER_DIR,
} = {}) {
  const fromEnv = env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (typeof fromEnv === 'string' && fromEnv.trim()) {
    return { credential: parseServiceAccount(fromEnv, 'FIREBASE_SERVICE_ACCOUNT_JSON'), source: 'env' };
  }
  const candidates = [env.FIREBASE_SERVICE_ACCOUNT_PATH, 'serviceAccount.json']
    .filter((p) => typeof p === 'string' && p.trim())
    .map((p) => resolve(serverDir, p.trim()));
  const file = candidates.find((p) => exists(p));
  if (!file) {
    throw new Error(
      'Không tìm thấy Firebase service account: đặt FIREBASE_SERVICE_ACCOUNT_JSON (deploy) hoặc tạo server/serviceAccount.json (local)',
    );
  }
  return { credential: parseServiceAccount(read(file), file), source: 'file' };
}
