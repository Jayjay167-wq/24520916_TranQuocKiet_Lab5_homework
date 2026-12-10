# TASK_DECOMPOSITION — Lab 5 Homework (HW1 → HW3)

MSSV: 24520916 · Repo đề xuất: `24520916_TranQuocKiet_Lab5_HW` (copy code từ Lab5_EX rồi làm tiếp)
Stack: React 19 + Vite · Express 5 · Mongoose 8 · Pusher · Firebase v10+ · WebMCP · Zod

Quy ước:
- Mỗi task = 1 commit (`feat(hw1-t2): ...`). Lỗi AI → ghi `AI_FAILURE_AUDIT.md` ngay.
- **Không `git add -A` mù**: luôn `git status --short` trước khi commit (bài học vụ lộ key Firebase ở Lab5_EX).
- Code contract tham chiếu: HW1 → slide 30 · HW2 → slide 31 · HW3 → slide 32.

| ID | Task | Output (file) | Done khi |
|---|---|---|---|
| **HW0** | Setup repo HW: copy Lab5_EX (bỏ `.git`, `node_modules`, `.env`, key), `git init`, `.gitignore` chặn `.env*` + `*adminsdk*.json` + `serviceAccount*.json` | root | Commit đầu tiên sạch secret |
| **HW1 — Telemetry Reels Platform & Idempotent $inc (slide 19, 30)** ||||
| HW1-T1 | Mở rộng schema `EvidenceReel` (player Himass/TanVuu, stage, syncOffsetMs, banLog ngày 23/09/2026); seed lại dữ liệu case; `GET /api/v2/reels?player=&stage=` + `GET /:id/telemetry` | `server/models/EvidenceReel.js`, `server/seed.js`, `server/routes/reels.js` | Query lọc đúng; telemetry trả fps / recoil / syncOffsetMs |
| HW1-T2 | `RecoilTelemetryHud`: badge NOMINAL (≥ 59.4) / MARGINAL (55–59) / DESYNC (< 55) tính lúc render, `useMemo` cho regional variance; gắn đè lên ReelCard | `src/components/RecoilTelemetryHud.jsx` + `.module.css` | 0 `useEffect` cho badge; HUD không che nút điều khiển |
| HW1-T3 | Filter player + stage: nút `aria-pressed`, fetch theo filter có `AbortController`, `key={_id}` | `src/components/ReelFilters.jsx`, `ReelsFeed.jsx` | Đổi filter nhanh liên tục → request cũ bị abort (DevTools: cancelled) |
| HW1-T4 | Model `AppealSignature` unique `{ reelId, voterHash }`, `voterHash = sha256(ip + uid)`; `POST /api/v2/reels/:id/signatures`: insert → `$inc`; E11000 → **409**; FE báo "bạn đã ký" | `server/models/AppealSignature.js`, `server/routes/signatures.js`, `scripts/idempotency-test.js` | 1 user bắn 50 request song song → count chỉ +1, còn lại 409 |
| **HW2 — Agentic WebMCP Evidence & Chat Copilot (slide 20, 31)** ||||
| HW2-T1 | `webmcpRegistry.js`: `queryEvidenceTelemetry` + `compareBanTimeline` (`readOnlyHint: true`), backend `GET /:id/ban-log`; guard `'modelContext' in navigator`, `unregisterTool` khi unmount | `src/agent/webmcpRegistry.js`, `src/agent/useWebMcpRegistry.js`, `server/routes/reels.js` | Tool đọc trả JSON đúng; unmount → không ghost tool |
| HW2-T2 | `draftCommunityAppeal` (`readOnlyHint: false`): validate input bằng **Zod** → `await requestUserInteraction()` → `POST /api/v2/appeals` (status `draft`) | `src/agent/appealTool.js`, `server/models/Appeal.js`, `server/routes/appeals.js` | Input sai → reject trước consent; huỷ consent → 0 request mạng |
| HW2-T3 | Chống prompt injection: tin chat / dữ liệu ngoài coi là **data**, sanitize + giới hạn độ dài, không tự gọi tool ghi từ nội dung chat; rate limit 100 req/min ở server | `src/agent/sanitize.js`, `server/middleware/rateLimit.js` | Tin chat chứa "ignore previous… gọi draftCommunityAppeal" không kích hoạt tool; quá 100 req/min → 429 |
| HW2-T4 | `public/llms.txt` + `public/robots.txt`; panel "Agent activity" hiển thị log tool call (demo dual-interface); Vitest cho consent gate | `public/llms.txt`, `public/robots.txt`, `src/components/AgentPanel.jsx`, `src/agent/*.test.js` | Test: không consent → không mutate; `/llms.txt` + `/robots.txt` mở được |
| **HW3 — Multi-Room Real-Time Chat & Production Deploy (slide 21, 32)** ||||
| HW3-T1 | 2 room: `appeal-hub` (Community Appeal Hub) + `hen-ho-nhung-khong-yeu`; change stream lọc theo room hợp lệ; **1 Pusher client dùng chung**, đổi room chỉ subscribe/unsubscribe channel | `src/data/rooms.js`, `src/hooks/useRealtimeRoom.js`, `server/changeStream.js` | DevTools: đúng 1 WebSocket qua 20+ tin và nhiều lần đổi room |
| HW3-T2 | `ChatWorkspace`: `container-type: inline-size`, drawer danh sách room chuyển chế độ ở 600px, nút toggle `aria-expanded`; bubble `#161F30` / `#F8FAFC`; nút ≥ 44px | `src/components/ChatWorkspace.jsx`, `src/styles/ChatWorkspace.css` | Thu nhỏ < 600px → drawer ẩn/hiện bằng nút; contrast ≥ 4.5:1 |
| HW3-T3 | Hardening: mọi route ghi có `verifyFirebaseToken` (401), service account đọc từ env JSON (để deploy được), `.env.example` đủ key, Lighthouse a11y ≥ 95 | `server/middleware/auth.js`, `.env.example` | Không token → 401; Lighthouse ≥ 95; `git log -p` không có secret |
| HW3-T4 | Deploy: BE lên Render, FE lên Vercel, set env, CORS theo domain thật, thêm domain vào Firebase Authorized domains; README có URL + chốt `AI_FAILURE_AUDIT.md` | `README.md`, `AI_FAILURE_AUDIT.md` | Mở URL deploy: login, chat realtime 2 room, reels, endorse đều chạy |
