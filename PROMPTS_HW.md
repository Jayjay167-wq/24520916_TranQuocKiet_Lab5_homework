# Prompts vibecode Lab 5 HW — 1 prompt / task

Mẹo:
- Mỗi session gửi **P0** một lần, rồi chỉ nhắc ID task. Qua HW mới thì `/clear` + P0 lại.
- Xong task: chạy thử → `git status --short` (không thấy `.env` / file `.json` key) → commit.
- AI sai thì sửa + ghi audit, đừng xoá dấu vết.

---

### P0 — mở đầu mỗi session
> mình làm homework lab 5, code nối tiếp từ phần exercise. đọc `project-rules.md` với `TASK_DECOMPOSITION_HW.md` giúp mình, làm từng task theo ID, xong task thì dừng cho mình review. code gọn, khỏi giải thích dài

---

## HW1 — Telemetry Reels & Idempotent $inc
**HW1-T1**
> thêm field cho EvidenceReel: player (Himass / TanVuu), stage (giải đấu), syncOffsetMs, với banLog có mốc ban 23/09/2026. seed lại khoảng 6–8 reel cho đủ 2 player. route GET /api/v2/reels cho lọc theo ?player=&stage=, thêm GET /:id/telemetry

**HW1-T2**
> làm RecoilTelemetryHud đè lên reel: hiện fps, verticalRecoilDeg, syncOffsetMs, badge NOMINAL nếu fps >= 59.4, MARGINAL 55–59, DESYNC dưới 55. badge tính thẳng lúc render, variance theo zone thì useMemo. đừng để HUD che mấy nút bên phải

**HW1-T3**
> thêm thanh lọc player với stage cho reels, nút có aria-pressed. đổi filter thì fetch lại có AbortController, bấm liên tục thì request cũ phải bị huỷ

**HW1-T4**
> ký kháng nghị phải idempotent: model AppealSignature unique index { reelId, voterHash }, voterHash = sha256(ip + uid). POST /api/v2/reels/:id/signatures insert trước rồi mới $inc, dính E11000 thì trả 409 không tăng gì. FE gặp 409 thì báo "bạn đã ký rồi". viết luôn script 1 user bắn 50 request song song để check chỉ +1

## HW2 — WebMCP Copilot
**HW2-T1**
> làm src/agent/webmcpRegistry.js register 2 tool đọc: queryEvidenceTelemetry (fps, recoil, desync theo reelId) với compareBanTimeline (so ban log với telemetry handcam), readOnlyHint true. backend thêm GET /:id/ban-log. có guard 'modelContext' in navigator, unmount thì unregister hết

**HW2-T2**
> thêm tool ghi draftCommunityAppeal (readOnlyHint false). input validate bằng zod trước, sai thì reject luôn. hợp lệ thì await requestUserInteraction rồi mới POST /api/v2/appeals lưu dạng draft. user huỷ thì throw, không gọi api

**HW2-T3**
> lo vụ prompt injection: nội dung chat với dữ liệu ngoài chỉ coi là data, sanitize + cắt độ dài trước khi đưa cho tool, không bao giờ tự chạy tool ghi chỉ vì trong tin nhắn có câu lệnh. server thêm rate limit 100 req/min

**HW2-T4**
> viết public/llms.txt (endpoint, tool nào cần consent, rate limit) với robots.txt. thêm panel nhỏ "Agent activity" log mấy lần tool được gọi để demo cho người lẫn agent. thêm test vitest: không consent thì không mutate

## HW3 — Multi-room Chat & Deploy
**HW3-T1**
> chat cần 2 room: appeal-hub (Community Appeal Hub) với hen-ho-nhung-khong-yeu. dùng chung 1 pusher client, đổi room chỉ unsubscribe channel cũ subscribe channel mới, không tạo socket mới. change stream bên server chỉ đẩy tin của room hợp lệ

**HW3-T2**
> làm ChatWorkspace dùng container query: rộng dưới 600px thì danh sách room thành drawer, có nút toggle aria-expanded. bubble nền #161F30 chữ #F8FAFC, nút tối thiểu 44px

**HW3-T3**
> chuẩn bị deploy: service account firebase đọc từ biến env (chuỗi json) thay vì file, route ghi nào cũng phải qua verifyFirebaseToken. cập nhật .env.example đủ key (để trống giá trị). check giúp mình mấy chỗ a11y để lighthouse lên 95

**HW3-T4**
> hướng dẫn ngắn deploy server lên render với frontend lên vercel: env nào set ở đâu, CORS đổi sang domain thật, nhớ thêm domain vào firebase authorized domains. xong viết README có link deploy
