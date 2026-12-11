import { useEffect, useLayoutEffect, useRef } from 'react';
import { useAppState } from '../context/useApp.js';
import { auth } from '../lib/firebase.js';
import { postMessage } from '../lib/api.js';
import { ROOM_IDS } from '../data/rooms.js';
import { asUntrustedData, looksLikeInjection, sanitizeUntrustedText } from '../agent/sanitize.js';
import { withActivity } from '../agent/activityLog.js';

const MAX_LEN = 500;

export function useWebMcpTools() {
  const { evidenceList } = useAppState();

  // Giữ data mới nhất cho execute mà không phải đăng ký lại tool mỗi lần render
  const latest = useRef({ evidenceList });
  useLayoutEffect(() => {
    latest.current = { evidenceList };
  });

  useEffect(() => {
    if (!('modelContext' in navigator)) return;
    const mc = navigator.modelContext;

    mc.registerTool(withActivity({
      name: 'searchEvidenceClips',
      description: 'Tìm clip bằng chứng theo player và/hoặc tag (aimbot, wallhack, recoil, speedhack).',
      inputSchema: {
        type: 'object',
        properties: {
          player: { type: 'string', description: 'Tên player, vd Himass, TanVuu' },
          tag: { type: 'string' },
          limit: { type: 'integer', minimum: 1, maximum: 20, default: 10 },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      async execute({ player, tag, limit = 10 } = {}) {
        const p = typeof player === 'string' ? player.trim().toLowerCase() : '';
        const t = typeof tag === 'string' ? tag.trim().toLowerCase() : '';
        const n = Math.min(Math.max(Number(limit) || 10, 1), 20);
        const clips = latest.current.evidenceList
          .filter((c) => (!p || c.player.toLowerCase() === p) && (!t || c.tag === t))
          .slice(0, n)
          .map(({ _id, title, tag: ctag, player: cp, date }) => ({
            _id,
            title: asUntrustedData(title, { source: 'evidence.title', maxLength: 200 }),
            tag: ctag,
            player: cp,
            date,
          }));
        return { count: clips.length, clips };
      },
    }));

    mc.registerTool(withActivity({
      name: 'sendSupportMessage',
      description: 'Gửi tin nhắn ủng hộ vào phòng chat công khai. Cần người dùng xác nhận.',
      inputSchema: {
        type: 'object',
        properties: {
          roomId: { type: 'string', enum: ROOM_IDS },
          message: { type: 'string', minLength: 1, maxLength: MAX_LEN },
        },
        required: ['roomId', 'message'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false },
      async execute({ roomId, message } = {}, client) {
        // 1. Validate input từ agent (không tin tưởng)
        if (!ROOM_IDS.includes(roomId)) throw new Error(`roomId không hợp lệ: ${roomId}`);
        // (HW2-T3) bỏ ký tự ẩn/điều khiển; quá dài thì reject chứ không âm thầm cắt
        const text = typeof message === 'string' ? sanitizeUntrustedText(message, { maxLength: 4000 }) : '';
        if (!text || text.length > MAX_LEN) throw new Error(`message phải 1–${MAX_LEN} ký tự`);
        const warning = looksLikeInjection(text) ? '⚠ Tin có câu giống lệnh điều khiển AI. Đọc kỹ!\n\n' : '';

        // 2. Consent gate — chưa xác nhận thì KHÔNG có request nào
        const ask = client?.requestUserInteraction ?? mc.requestUserInteraction;
        const confirmed = await ask(() =>
          window.confirm(`${warning}AI agent muốn gửi vào phòng "${roomId}":\n\n"${text}"\n\nĐồng ý gửi?`),
        );
        if (!confirmed) throw new Error('Action canceled by user');

        // 3. Gửi với ID token của người dùng hiện tại
        const user = auth.currentUser;
        if (!user) throw new Error('Người dùng chưa đăng nhập');
        const token = await user.getIdToken();
        const saved = await postMessage(roomId, { text, role: 'agent' }, token);
        return { ok: true, _id: saved._id };
      },
    }));

    return () => {
      mc.unregisterTool('searchEvidenceClips');
      mc.unregisterTool('sendSupportMessage');
    };
  }, []);
}
