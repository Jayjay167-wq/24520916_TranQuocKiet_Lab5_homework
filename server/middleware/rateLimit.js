// HW2-T3: rate limit fixed-window trong bộ nhớ, mặc định 100 request / phút / IP → 429
// Đủ cho 1 instance (lab). Nhiều instance thì cần store dùng chung (Redis).
export function rateLimit({ windowMs = 60_000, max = 100, keyFn = (req) => req.ip ?? 'unknown' } = {}) {
  const hits = new Map(); // key → { count, resetAt }

  // Dọn key hết hạn để Map không phình mãi; unref để không giữ process sống
  const sweeper = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }, windowMs);
  sweeper.unref?.();

  return function rateLimitMiddleware(req, res, next) {
    const now = Date.now();
    const key = keyFn(req);
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;

    const resetSec = Math.ceil((entry.resetAt - now) / 1000);
    res.set('RateLimit-Limit', String(max));
    res.set('RateLimit-Remaining', String(Math.max(0, max - entry.count)));
    res.set('RateLimit-Reset', String(resetSec));

    if (entry.count > max) {
      res.set('Retry-After', String(resetSec));
      return res.status(429).json({ error: 'Too many requests', retryAfterSec: resetSec });
    }
    next();
  };
}
