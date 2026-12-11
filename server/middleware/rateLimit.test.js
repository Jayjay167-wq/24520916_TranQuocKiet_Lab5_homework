import { describe, it, expect, vi } from 'vitest';
import { rateLimit } from './rateLimit.js';

const fakeRes = () => {
  const res = { headers: {}, statusCode: 200, body: null };
  res.set = (k, v) => ((res.headers[k] = v), res);
  res.status = (c) => ((res.statusCode = c), res);
  res.json = (b) => ((res.body = b), res);
  return res;
};

describe('rateLimit 100 req/phút', () => {
  it('request thứ 101 cùng IP → 429 + Retry-After; IP khác không bị ảnh hưởng', () => {
    const mw = rateLimit({ max: 100 });
    const next = vi.fn();
    for (let i = 0; i < 100; i++) mw({ ip: '1.1.1.1' }, fakeRes(), next);
    expect(next).toHaveBeenCalledTimes(100);

    const res = fakeRes();
    mw({ ip: '1.1.1.1' }, res, next);
    expect(res.statusCode).toBe(429);
    expect(Number(res.headers['Retry-After'])).toBeGreaterThan(0);
    expect(next).toHaveBeenCalledTimes(100);

    mw({ ip: '2.2.2.2' }, fakeRes(), next);
    expect(next).toHaveBeenCalledTimes(101);
  });

  it('hết cửa sổ thời gian → được gọi lại', () => {
    vi.useFakeTimers();
    const mw = rateLimit({ max: 1, windowMs: 1000 });
    const next = vi.fn();
    mw({ ip: 'x' }, fakeRes(), next);
    const blocked = fakeRes();
    mw({ ip: 'x' }, blocked, next);
    expect(blocked.statusCode).toBe(429);
    vi.advanceTimersByTime(1001);
    mw({ ip: 'x' }, fakeRes(), next);
    expect(next).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});
