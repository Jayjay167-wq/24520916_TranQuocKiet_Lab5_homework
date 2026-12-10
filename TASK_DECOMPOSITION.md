# TASK_DECOMPOSITION — Lab 5 (3 Exercises theo 3 Sprint)

MSSV: 24520916 · Repo: `uits3t-lab5-realtime-agentic` · Stack: React 19 + Vite · Express 5 · Mongoose 8 · Pusher · Firebase v10+ · WebMCP

Gộp theo sprint trong slide: **Ex1** = Ex 0.1 + 0.2 (Sprint 1) · **Ex2** = Ex 1.1 + 1.2 (Sprint 2) · **Ex3** = Ex 2.1 + 2.2 + 3.1 + 3.2 (Sprint 3).
Quy ước: mỗi task = 1 commit (`feat(ex1-t2): ...`). Lỗi AI sinh ra → ghi vào `AI_FAILURE_AUDIT.md` ngay lúc gặp.

| ID | Task | Output (file) | Done khi |
|---|---|---|---|
| **EX1 — Pure useReducer, Split Context & Derived Pagination** ||||
| EX1-T1 | Scaffold Vite React 19 + `project-rules.md`, `.env.example`, `.gitignore`; viết `appReducer` thuần + `initialState` (theme, activeTab, evidenceList, filterTag, currentPage, pageSize) | root, `src/context/appReducer.js` | `npm run dev` chạy; test Vitest xác nhận reducer không mutate |
| EX1-T2 | `AppProvider` tách `AppStateContext` / `AppDispatchContext` + `useAppState` / `useAppDispatch`, sync `dataset.theme`; refactor ThemeToggle + TabBar (fix `class=`, toggle ngược) | `src/context/AppProvider.jsx`, `src/components/` | Component chỉ dùng dispatch không re-render khi state đổi |
| EX1-T3 | Mock ~20 evidence (`_id`, tag, player); `EvidenceGrid` filter + slice bằng `useMemo`; Pagination + FilterBar dispatch `SET_PAGE` / `SET_FILTER` | `src/data/evidence.js`, `EvidenceGrid.jsx`, `Pagination.jsx`, `FilterBar.jsx` | 0 `useEffect` cho pagination, `key={_id}`, đổi filter → về trang 1 |
| EX1-T4 | Responsive: bỏ container 800px → `100dvh`, `@container`, nút ≥ 44×44px | `EvidenceGrid.css` | OK ở 360 / 768 / 1440px |
| **EX2 — 60fps Reels & Atomic $inc Backend** ||||
| EX2-T1 | `ReelsFeed` + `ReelCard`: `100dvh`, `scroll-snap-type: y mandatory`, `object-fit: cover`; `IntersectionObserver(0.75)` play/pause, `.play().catch()` → muted, `disconnect()` | `src/components/Reel*.jsx`, `Reels.css` | Snap từng reel, CLS = 0, chỉ 1 video chạy |
| EX2-T2 | Ticker telemetry bằng CSS `@keyframes` (bỏ react-ticker, MUI v4) + a11y nút mute/endorse (aria-label, 44px, bàn phím) | `Reels.css`, `ReelCard.jsx` | Không còn dep cũ; Tab qua mọi nút có focus ring |
| EX2-T3 | `server/` Express 5 + Mongoose 8 (async, không option cũ); schema `EvidenceReel` (endorsements Number min 0, timestamps, index); `GET /api/v2/reels` + `PATCH /:id/endorse` dùng `$inc` | `server/index.js`, `server/models/EvidenceReel.js`, `server/routes/reels.js` | 404 khi sai id; không read-modify-write |
| EX2-T4 | Nối nút endorse FE → API (AbortController); script bắn 50 request song song | `scripts/race-test.js` | Count tăng đúng 50 |
| **EX3 — Real-time Chat & Agentic WebMCP** ||||
| EX3-T1 | Backend real-time: schema `Message`, middleware verify Firebase ID token (firebase-admin), `POST/GET /api/v2/rooms/:roomId/messages`, `Message.watch(insert)` → `pusher.trigger('room-<id>')` | `server/models/Message.js`, `server/middleware/auth.js`, `server/changeStream.js` | Không token → 401; insert DB → client nhận realtime |
| EX3-T2 | Frontend real-time: `lib/firebase.js` v10 modular + Login; hook `useRealtimeRoom` deps `[roomId, dispatch]` + cleanup `unbind_all` / `disconnect`; UI `ChatRoom` | `src/lib/firebase.js`, `src/hooks/useRealtimeRoom.js`, `ChatRoom.jsx` | DevTools: đúng 1 WebSocket qua 15 tin; đổi room socket cũ đóng |
| EX3-T3 | WebMCP: shim `navigator.modelContext`; tool read-only `searchEvidenceClips` (`readOnlyHint`); tool ghi `sendSupportMessage` có `await requestUserInteraction()`; `unregisterTool` khi unmount | `src/lib/mcpShim.js`, `src/hooks/useWebMcpTools.js` | Không confirm → không có request; unmount → không ghost tool |
| EX3-T4 | Polish: `public/llms.txt`, thay styled-components / phosphor-react → CSS Modules + `lucide-react`, chốt `AI_FAILURE_AUDIT.md`, Lighthouse a11y ≥ 95, check secret | `public/llms.txt`, `AI_FAILURE_AUDIT.md` | Build sạch; không key nào trong git |
