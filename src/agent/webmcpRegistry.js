// WebMCP registry cho Evidence Copilot (HW2).
// Tool là factory nhận deps (api, ...) → test được mà không cần trình duyệt / Firebase.
import { telemetryStatus } from '../lib/telemetry.js';
import { asUntrustedData, UNTRUSTED_NOTICE } from './sanitize.js';

const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;
// Lệch handcam ↔ màn hình quá ngưỡng này thì handcam không đủ tin cậy để đối chiếu (chọn 100 ms ≈ 6 frame @60fps)
export const SYNC_TOLERANCE_MS = 100;

const reelIdSchema = {
  type: 'object',
  properties: { reelId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$', description: 'ObjectId của reel' } },
  required: ['reelId'],
  additionalProperties: false,
};

function requireReelId(args) {
  const reelId = typeof args?.reelId === 'string' ? args.reelId.trim() : '';
  if (!OBJECT_ID_RE.test(reelId)) throw new Error('reelId phải là ObjectId 24 ký tự hex');
  return reelId;
}

const summarizeTelemetry = (t) => {
  const status = telemetryStatus(t.fps);
  return {
    fps: t.fps,
    verticalRecoilDeg: t.verticalRecoilDeg,
    syncOffsetMs: t.syncOffsetMs,
    status,
    desync: status === 'DESYNC' || Math.abs(t.syncOffsetMs ?? 0) > SYNC_TOLERANCE_MS,
  };
};

/** Tool chỉ đọc — readOnlyHint: true, không cần consent */
export function createReadTools({ api }) {
  return [
    {
      name: 'queryEvidenceTelemetry',
      description:
        'Đọc telemetry handcam của một reel bằng chứng: fps, verticalRecoilDeg, syncOffsetMs, badge NOMINAL/MARGINAL/DESYNC.',
      inputSchema: reelIdSchema,
      annotations: { readOnlyHint: true },
      async execute(args) {
        const reelId = requireReelId(args);
        const t = await api.getReelTelemetry(reelId);
        return { reelId, player: t.player, stage: t.stage, ...summarizeTelemetry(t) };
      },
    },
    {
      name: 'compareBanTimeline',
      description:
        'So banLog (mốc ban 23/09/2026, kháng nghị…) của reel với telemetry handcam để xem handcam có đủ tin cậy làm bằng chứng không.',
      inputSchema: reelIdSchema,
      annotations: { readOnlyHint: true },
      async execute(args) {
        const reelId = requireReelId(args);
        const [log, t] = await Promise.all([api.getReelBanLog(reelId), api.getReelTelemetry(reelId)]);
        const telemetry = summarizeTelemetry(t);
        // note là text ngoài (người nhập) → sanitize + cắt 280 ký tự, đánh dấu untrusted
        const events = (log.banLog ?? []).map((e) => ({
          at: e.at,
          action: e.action,
          note: asUntrustedData(e.note, { source: 'banLog.note', maxLength: 280 }),
        }));
        const ban = events.find((e) => e.action === 'ban') ?? null;
        const appealed = events.some((e) => e.action === 'appeal' && ban && new Date(e.at) >= new Date(ban.at));

        const handcamReliable = !telemetry.desync;
        const verdict = !ban
          ? 'Không có mốc ban trong banLog.'
          : handcamReliable
            ? 'Handcam đồng bộ tốt (fps ổn định, lệch sync trong ngưỡng) → dùng được để đối chiếu với quyết định ban.'
            : 'Handcam bị lệch/giảm fps → chưa đủ tin cậy, cần thêm bằng chứng trước khi kháng nghị.';

        return {
          reelId,
          player: log.player,
          banAt: ban?.at ?? null,
          appealedAfterBan: appealed,
          events,
          telemetry,
          syncToleranceMs: SYNC_TOLERANCE_MS,
          handcamReliable,
          verdict,
          notice: UNTRUSTED_NOTICE,
        };
      },
    },
  ];
}

/** Đăng ký danh sách tool, trả về cleanup gỡ đúng những tool đã đăng ký thành công */
export function registerTools(mc, tools) {
  const registered = [];
  try {
    for (const tool of tools) {
      mc.registerTool(tool);
      registered.push(tool.name);
    }
  } catch (err) {
    registered.forEach((name) => mc.unregisterTool(name));
    throw err;
  }
  return () => registered.forEach((name) => mc.unregisterTool(name));
}
