// HW2-T2: tool GHI draftCommunityAppeal — readOnlyHint: false
// Thứ tự bắt buộc: zod validate → requestUserInteraction (consent) → POST. Sai ở bước nào thì dừng ở bước đó.
import { z } from 'zod';
import { looksLikeInjection, sanitizeUntrustedText } from './sanitize.js';

export const APPEAL_PLAYERS = ['Himass', 'TanVuu'];

export const draftAppealSchema = z
  .object({
    reelId: z.string().trim().regex(/^[a-f0-9]{24}$/i, 'reelId phải là ObjectId 24 ký tự hex'),
    player: z.enum(APPEAL_PLAYERS),
    title: z.string().trim().min(5, 'title tối thiểu 5 ký tự').max(120, 'title tối đa 120 ký tự'),
    summary: z.string().trim().min(20, 'summary tối thiểu 20 ký tự').max(2000, 'summary tối đa 2000 ký tự'),
  })
  .strict(); // field lạ (status, authorUid…) → reject, agent không tự set được

export class ToolInputError extends Error {
  constructor(issues) {
    super(`Input không hợp lệ: ${issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`).join('; ')}`);
    this.name = 'ToolInputError';
    this.issues = issues;
  }
}

export const CANCELED_MESSAGE = 'Action canceled by user';

const defaultConfirm = (message) => window.confirm(message);

/**
 * deps:
 *  - createAppeal(body, token) → Promise   (POST /api/v2/appeals)
 *  - getToken() → Promise<string | null>   (Firebase ID token của người dùng hiện tại)
 *  - confirm(message) → boolean            (UI xác nhận; mặc định window.confirm)
 *  - fallbackRequestUserInteraction        (navigator.modelContext.requestUserInteraction khi client không có)
 */
export function createAppealTool({ createAppeal, getToken, confirm = defaultConfirm, fallbackRequestUserInteraction }) {
  return {
    name: 'draftCommunityAppeal',
    description:
      'Tạo BẢN NHÁP kháng nghị cộng đồng cho một reel (status "draft"). Luôn hỏi người dùng xác nhận trước khi lưu.',
    inputSchema: {
      type: 'object',
      properties: {
        reelId: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
        player: { type: 'string', enum: APPEAL_PLAYERS },
        title: { type: 'string', minLength: 5, maxLength: 120 },
        summary: { type: 'string', minLength: 20, maxLength: 2000 },
      },
      required: ['reelId', 'player', 'title', 'summary'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false },

    async execute(args, client) {
      // 1. Validate — input từ agent là không tin cậy; sai thì reject trước khi hỏi consent
      // (HW2-T3) text có thể bê từ chat → bỏ ký tự ẩn/điều khiển; cắt cứng 4000 để chặn payload khổng lồ,
      // giới hạn thật (120 / 2000) do zod kiểm và REJECT chứ không âm thầm cắt
      const cleaned = { ...(args ?? {}) };
      for (const key of ['title', 'summary']) {
        if (typeof cleaned[key] === 'string') cleaned[key] = sanitizeUntrustedText(cleaned[key], { maxLength: 4000 });
      }
      const parsed = draftAppealSchema.safeParse(cleaned);
      if (!parsed.success) throw new ToolInputError(parsed.error.issues);
      const draft = parsed.data;

      // 2. Consent gate — chưa có "đồng ý" thì không có request mạng nào
      const ask = client?.requestUserInteraction ?? fallbackRequestUserInteraction;
      if (typeof ask !== 'function') throw new Error('Không hỏi được xác nhận người dùng → không thực hiện');
      const warning = looksLikeInjection(`${draft.title}\n${draft.summary}`)
        ? '⚠ Nội dung có câu giống lệnh điều khiển AI (có thể là prompt injection từ chat). Đọc kỹ trước khi đồng ý.\n\n'
        : '';
      const confirmed = await ask(() =>
        confirm(
          warning +
            `AI agent muốn tạo BẢN NHÁP kháng nghị cho ${draft.player}:\n\n` +
            `Tiêu đề: ${draft.title}\n\n${draft.summary}\n\nĐồng ý lưu bản nháp?`,
        ),
      );
      if (confirmed !== true) throw new Error(CANCELED_MESSAGE);

      // 3. Ghi với token của người dùng hiện tại
      const token = await getToken();
      if (!token) throw new Error('Người dùng chưa đăng nhập');
      const saved = await createAppeal(draft, token);
      return { ok: true, _id: saved._id, status: saved.status };
    },
  };
}
