// Bắn N request PATCH /endorse song song, kiểm tra count tăng đúng N
// Dùng: npm run race -- [reelId] [N]
// HW3-T3: endorse cần Bearer token → ID_TOKEN hoặc tự tạo user test (scripts/lib/testAuth.js)
import { getTestAuth } from './lib/testAuth.js';

const BASE = process.env.API_URL ?? 'http://localhost:5000';
const [argId, argN] = process.argv.slice(2);
const N = Number(argN ?? 50);

const list = async () => {
  const res = await fetch(`${BASE}/api/v2/reels`);
  if (!res.ok) throw new Error(`GET reels → HTTP ${res.status}`);
  return res.json();
};

const reels = await list();
const id = argId ?? reels[0]?._id;
if (!id) throw new Error('Không có reel nào — chạy `npm run seed` trong server/ trước');
const before = reels.find((r) => r._id === id)?.endorsements;
if (before === undefined) throw new Error(`Không tìm thấy reel ${id}`);

const auth = await getTestAuth('race-test');
console.log(`Reel ${id}: before = ${before}, bắn ${N} request song song...`);
const t0 = performance.now();
const results = await Promise.allSettled(
  Array.from({ length: N }, () =>
    fetch(`${BASE}/api/v2/reels/${id}/endorse`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${auth.idToken}` },
    }),
  ),
);
await auth.cleanup();
const ms = Math.round(performance.now() - t0);
const ok = results.filter((r) => r.status === 'fulfilled' && r.value.ok).length;

const after = (await list()).find((r) => r._id === id).endorsements;
const delta = after - before;
console.log(`OK ${ok}/${N} trong ${ms}ms · after = ${after} · delta = ${delta}`);

if (ok === N && delta === N) {
  console.log('PASS — $inc atomic, không mất update');
} else {
  console.error(`FAIL — mong đợi +${N}, thực tế +${delta}`);
  process.exitCode = 1;
}
