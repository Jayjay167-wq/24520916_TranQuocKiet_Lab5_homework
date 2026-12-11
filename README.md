# #JusticeForHimassTanVuu — Evidence Hub (UIT S3T Lab 5 Homework)

MSSV 24520916 · Trần Quốc Kiệt

Kho bằng chứng handcam, reels telemetry, ký kháng nghị idempotent, copilot WebMCP và chat real-time 2 phòng cho cộng đồng kháng nghị vụ ban Himass / TanVuu (mốc ban 23/09/2026).

## Link deploy

| Thành phần | URL |
|---|---|
| Frontend (Vercel) | _(dán link Vercel vào đây)_ |
| Backend (Render) | _(dán link Render vào đây)_ — health check: `<link>/api/health` |
| Repo | https://github.com/Jayjay167-wq/24520916_TranQuocKiet_Lab5_homework |

## Stack

React 19 + Vite · Express 5 · Mongoose 8 (MongoDB Atlas, change stream) · Pusher Channels · Firebase Auth v10 (modular) + firebase-admin · WebMCP (`navigator.modelContext`) · Zod · Vitest

## Kiến trúc

```text
 Trình duyệt (Vercel)                                   Render                         Dịch vụ ngoài
┌──────────────────────────────┐   REST /api/v2/*   ┌───────────────────────────┐
│ React SPA                    │ ─────────────────▶ │ Express 5                 │ ──▶ MongoDB Atlas
│  · Evidence / Reels / Chat   │  Bearer ID token   │  · rate limit 100/phút/IP │       (reels, messages,
│  · WebMCP tools + consent    │                    │  · verifyFirebaseToken    │        appeals, signatures)
│  · 1 Pusher client dùng chung│                    │    cho mọi route ghi      │
└──────────────┬───────────────┘                    │  · change stream messages │ ──▶ Pusher (trigger)
               │ Google sign-in                     └───────────────────────────┘
               ▼                                                 │ verifyIdToken
         Firebase Auth ◀─────────────────────────────────────────┘
               ▲
               └── WebSocket Pusher: channel room-<roomId>, event new-message
```

- **Ghi tin chat**: FE `POST /api/v2/rooms/:roomId/messages` → Mongo insert → change stream (chỉ room hợp lệ) → Pusher `room-<roomId>` → mọi client đang subscribe nhận tin. Route POST không tự push.
- **Realtime FE**: 1 Pusher client (1 WebSocket) cho cả app. Đổi room chỉ `unsubscribe` channel cũ, `subscribe` channel mới.
- **Room hợp lệ**: `appeal-hub` (Community Appeal Hub), `hen-ho-nhung-khong-yeu` (Hẹn Hò Nhưng Không Yêu). Nguồn sự thật: `server/lib/rooms.js`; FE: `src/data/rooms.js`.
- **Ghi dữ liệu** (endorse, ký kháng nghị, gửi tin, tạo appeal) đều cần Firebase ID token → thiếu/sai → 401.
- **Agent**: tool đọc (`readOnlyHint: true`) chạy ngay; tool ghi validate bằng Zod rồi mới `requestUserInteraction()`. Chi tiết cho agent: [`public/llms.txt`](public/llms.txt).

```text
src/
  agent/        WebMCP registry, tool appeal (Zod + consent), sanitize, activity log
  components/   EvidenceGrid, ReelsFeed/ReelCard/HUD, ChatRoom → ChatWorkspace, AgentPanel
  hooks/        useRealtimeRoom (Pusher), useAuthUser, useWebMcpTools
  lib/          api.js, firebase.js, pusherClient.js + roomChannel.js, telemetry.js
  styles/       ChatWorkspace.css (container query)
server/
  routes/       reels, signatures, appeals, rooms
  models/       EvidenceReel, AppealSignature, Appeal, Message
  middleware/   auth (Firebase), rateLimit
  lib/          rooms, serviceAccount, pusher
  changeStream.js
scripts/        race-test.js, idempotency-test.js
```

## Chạy local

Yêu cầu: Node ≥ 20.6, MongoDB **replica set** (Atlas free tier là đủ, change stream cần replica set), tài khoản Pusher Channels, project Firebase bật Google sign-in.

```powershell
git clone https://github.com/Jayjay167-wq/24520916_TranQuocKiet_Lab5_homework.git
cd 24520916_TranQuocKiet_Lab5_homework
npm install
npm install --prefix server
Copy-Item .env.example .env
```

1. Điền `.env` (bảng biến bên dưới). Local đặt `VITE_API_URL=http://localhost:5000`, `CLIENT_ORIGIN=http://localhost:5173`.
2. Firebase Console → Project settings → Service accounts → **Generate new private key** → lưu thành `server/serviceAccount.json` (đã nằm trong `.gitignore`).
3. Seed dữ liệu reels: `npm run seed --prefix server`
4. Chạy (2 terminal):
   ```powershell
   npm run dev --prefix server
   npm run dev
   ```
5. Mở http://localhost:5173

| Lệnh | Việc |
|---|---|
| `npm test` | Vitest: reducer, consent gate, Zod, sanitize, rate limit, rooms, Pusher channel, service account |
| `npm run race` | 50 PATCH endorse song song → count +50 ($inc atomic) |
| `npm run idempotency` | 50 POST ký kháng nghị song song cùng 1 user → chỉ +1, còn lại 409 |
| `npm run build` | Build FE vào `dist/` |

> `race` và `idempotency` dùng chung quota 100 request/phút: chạy cách nhau 1 phút.

### Biến môi trường

| Biến | Ở đâu | Ghi chú |
|---|---|---|
| `VITE_API_URL` | Vercel / `.env` | URL backend, không có `/` cuối |
| `VITE_PUSHER_KEY`, `VITE_PUSHER_CLUSTER` | Vercel / `.env` | Key public của Pusher |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` | Vercel / `.env` | Firebase web config (public) |
| `MONGODB_URI` | Render / `.env` | **Secret** |
| `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER` | Render / `.env` | `PUSHER_SECRET` là **secret** |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Render | **Secret**, nguyên chuỗi JSON 1 dòng (hoặc base64) |
| `FIREBASE_SERVICE_ACCOUNT_PATH` | `.env` (local) | Để trống = `server/serviceAccount.json` |
| `CLIENT_ORIGIN` | Render / `.env` | Domain FE được phép (CORS), nhiều domain cách nhau dấu phẩy |
| `PORT` | (Render tự set) | Local mặc định 5000 |
| `RATE_LIMIT_MAX` | tuỳ chọn | Mặc định 100 request/phút/IP |
| `API_URL`, `ID_TOKEN` | `.env` (script) | Cho `race` / `idempotency` |

## Deploy

Thứ tự: **Atlas → Render (backend) → Vercel (frontend) → quay lại Render sửa CORS → Firebase authorized domains**.

### 1. MongoDB Atlas

- Network Access → Add IP `0.0.0.0/0` (Render free không có IP tĩnh). Bù lại: user DB riêng cho app, mật khẩu mạnh.
- Seed lên Atlas từ máy local: đặt `MONGODB_URI` của Atlas trong `.env` rồi `npm run seed --prefix server`.
- Nếu DB còn tin nhắn của room cũ `hen-ho` (trước HW3), đổi sang room mới trong mongosh:
  `db.messages.updateMany({ roomId: 'hen-ho' }, { $set: { roomId: 'hen-ho-nhung-khong-yeu' } })`

### 2. Backend lên Render

New → **Web Service** → chọn repo GitHub:

| Mục | Giá trị |
|---|---|
| Root Directory | `server` |
| Runtime | Node |
| Build Command | `npm ci` |
| Start Command | `npm run start:prod` (không dùng `npm start` vì script đó đọc `../.env`, trên Render không có file này) |
| Health Check Path | `/api/health` |

**Environment** (Render → service → Environment): `MONGODB_URI`, `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER`, `FIREBASE_SERVICE_ACCOUNT_JSON`, `CLIENT_ORIGIN` (tạm để `http://localhost:5173`, sửa ở bước 4), `NODE_VERSION=22`.

Lấy `FIREBASE_SERVICE_ACCOUNT_JSON` dạng 1 dòng vào clipboard rồi dán vào Render:

```powershell
Get-Content server\serviceAccount.json -Raw | ConvertFrom-Json | ConvertTo-Json -Compress -Depth 10 | Set-Clipboard
```

Ghi chú:
- Server đã `app.set('trust proxy', 1)` → `req.ip` là IP thật của người dùng sau proxy Render (rate limit và `voterHash` mới đúng).
- Gói free ngủ sau ~15 phút không có request; request đầu tiên mất khoảng 30–60 giây để server dậy.
- Log khởi động đúng: `MongoDB connected`, `Firebase Admin: service account từ FIREBASE_SERVICE_ACCOUNT_JSON`, `API http://localhost:<PORT>`.

### 3. Frontend lên Vercel

Add New → Project → import repo:

| Mục | Giá trị |
|---|---|
| Framework Preset | Vite |
| Root Directory | `./` (gốc repo) |
| Build Command | `npm run build` |
| Output Directory | `dist` |

**Environment Variables** (Vercel → Project → Settings → Environment Variables, môi trường Production): `VITE_API_URL=https://<app>.onrender.com`, `VITE_PUSHER_KEY`, `VITE_PUSHER_CLUSTER`, `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`.

Biến `VITE_*` được nhúng lúc build → đổi biến xong phải **Redeploy**.

### 4. CORS theo domain thật

Render → Environment → sửa:

```text
CLIENT_ORIGIN=https://<app>.vercel.app
```

- Không có `/` cuối. Muốn vẫn chạy FE local trỏ vào backend Render: `https://<app>.vercel.app,http://localhost:5173`.
- URL preview của Vercel (`<app>-git-…vercel.app`) là domain khác → bị CORS chặn trừ khi thêm vào danh sách.
- Lưu env → Render tự deploy lại.

### 5. Firebase Authorized domains

Firebase Console → Authentication → Settings → **Authorized domains** → Add domain → `<app>.vercel.app` (không có `https://`). Thiếu bước này thì đăng nhập Google báo `auth/unauthorized-domain`.

### 6. Kiểm tra sau deploy

- [ ] `https://<app>.onrender.com/api/health` trả `{"ok":true}`
- [ ] Mở link Vercel: tab Evidence, Reels hiển thị dữ liệu thật (không có banner "dữ liệu mẫu")
- [ ] Đăng nhập Google được
- [ ] Endorse / ký kháng nghị chạy khi đã đăng nhập; chưa đăng nhập thì báo cần đăng nhập
- [ ] Chat realtime cả 2 room bằng 2 trình duyệt; DevTools → Network → WS chỉ có 1 kết nối Pusher khi đổi room
- [ ] `/llms.txt`, `/robots.txt` mở được
- [ ] Dán link deploy vào bảng đầu README

## Bảo mật

- Secret chỉ nằm trong `.env` (local) hoặc dashboard Render; `.gitignore` chặn `.env*`, `serviceAccount*.json`, `*firebase-adminsdk*.json`.
- Kiểm tra lịch sử git không lộ secret (bỏ qua lock file vì chứa hash base64 dài). Lệnh sau phải **không in ra gì**:
  ```powershell
  git log -p -- . ":(exclude)package-lock.json" ":(exclude)server/package-lock.json" | Select-String -Pattern "mongodb\+srv://[^:\s]+:[^@\s<]+@", "[A-Za-z0-9+/]{60,}", "PUSHER_SECRET=[A-Za-z0-9]"
  ```
- Biến `VITE_*` là public (nằm trong bundle JS), không đặt secret server vào đó.
- Lỗi AI gặp trong quá trình làm: [`AI_FAILURE_AUDIT.md`](AI_FAILURE_AUDIT.md).
