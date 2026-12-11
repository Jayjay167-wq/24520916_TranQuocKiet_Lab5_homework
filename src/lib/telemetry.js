// Hàm thuần cho telemetry reel — không phụ thuộc React, test được bằng Vitest

export const TELEMETRY_STATUS = { NOMINAL: 'NOMINAL', MARGINAL: 'MARGINAL', DESYNC: 'DESYNC' };

// NOMINAL ≥ 59.4 · MARGINAL 55 – < 59.4 · DESYNC < 55
// (đề ghi MARGINAL "55–59": khoảng 59–59.4 bị hở → xếp vào MARGINAL vì chưa đạt ngưỡng NOMINAL)
export function telemetryStatus(fps) {
  if (!Number.isFinite(fps)) return TELEMETRY_STATUS.DESYNC;
  if (fps >= 59.4) return TELEMETRY_STATUS.NOMINAL;
  if (fps >= 55) return TELEMETRY_STATUS.MARGINAL;
  return TELEMETRY_STATUS.DESYNC;
}

// Recoil dọc chuẩn (độ) theo server giải đấu — hằng số tham chiếu, chỉnh theo dữ liệu thật nếu có
export const ZONE_BASELINES = Object.freeze({ SEA: 14.5, KR: 13.2, NA: 15.6 });
export const ZONES = Object.keys(ZONE_BASELINES);
export const DEFAULT_ZONE = 'SEA';

// So recoil của reel với baseline zone. Zone lạ → dùng SEA.
export function calcZoneDelta(verticalRecoilDeg, zone = DEFAULT_ZONE) {
  const key = Object.hasOwn(ZONE_BASELINES, zone) ? zone : DEFAULT_ZONE;
  const baselineDeg = ZONE_BASELINES[key];
  if (!Number.isFinite(verticalRecoilDeg)) {
    return { zone: key, baselineDeg, deltaDeg: null, deltaPct: null };
  }
  const deltaDeg = Math.round((verticalRecoilDeg - baselineDeg) * 10) / 10;
  const deltaPct = Math.round((deltaDeg / baselineDeg) * 1000) / 10;
  return { zone: key, baselineDeg, deltaDeg, deltaPct };
}
