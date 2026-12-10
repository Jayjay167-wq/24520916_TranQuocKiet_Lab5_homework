# AI_FAILURE_AUDIT.md — Lab 5 (MSSV 24520916)

Ghi lại mọi đoạn code AI sinh ra bị sai trong lúc làm lab: prompt gây lỗi, nguyên nhân gốc, và bản sửa thủ công đã kiểm chứng.

| # | Task | Công cụ AI | Loại lỗi | Trạng thái |
|---|------|------------|----------|------------|
| 1 | EX2-T1 / EX2-T3 | Claude | Layout tràn viewport + link video mẫu chết / sai codec | Đã sửa |
| 2 | EX3-T4 | Claude | Merge conflict marker bị commit vào CSS Module | Đã sửa |

---

## #1 — Reels hiển thị màn hình đen (EX2-T1, EX2-T3)

**Prompt gây lỗi**
> qua phần reels: làm ReelsFeed + ReelCard kiểu tiktok, cao 100dvh, scroll-snap y mandatory, video object-fit cover. thêm IntersectionObserver threshold 0.75, vào view thì play ra thì pause, autoplay bị chặn thì catch rồi chuyển muted, unmount nhớ disconnect

**Triệu chứng**
Tab Reels toàn màn hình đen, video không phát, không có lỗi trên console. Nút điều khiển phía dưới reel bị đẩy ra ngoài màn hình.

**Root cause**
1. AI làm đúng nguyên văn "cao 100dvh" cho cả `.reels-feed` và `.reel-card`, nhưng feed lại nằm **dưới header + tab bar** → mỗi reel cao hơn phần nhìn thấy, tràn xuống dưới viewport. IntersectionObserver dùng root mặc định (viewport) nên tỉ lệ hiển thị có lúc < 0.75 → không bao giờ gọi `play()`.
2. `seed.js` dùng link mẫu `storage.googleapis.com/gtv-videos-bucket/sample/*.mp4` (lấy từ training data cũ): link không còn ổn định và là MP4/H.264, trình duyệt nhúng của VS Code (Electron không có codec độc quyền) không phát được.
3. `<video>` không có `onError` → lỗi tải video bị nuốt im lặng, chỉ thấy khung đen nên khó debug.

**Diff fix**
```diff
/* src/index.css */
- .app-shell { min-block-size: 100dvh; display: flex; flex-direction: column; }
- .app-main { flex: 1; }
+ .app-shell { block-size: 100dvh; display: flex; flex-direction: column; }
+ .app-main { flex: 1; min-block-size: 0; overflow-y: auto; }

/* Reels.css (sau EX3-T4 là Reels.module.css) */
  .feed {
-   block-size: 100dvh;
+   block-size: 100%; /* lấp đầy app-main, không tràn dưới header */
  .card {
-   block-size: 100dvh;
+   block-size: 100%;
```
```diff
// ReelCard.jsx
-   { threshold: 0.75 },
+   { root: containerRef.current?.parentElement ?? null, threshold: 0.75 },
...
+   onError={() => setVideoFailed(true)}
  />
+ {videoFailed && <p className={styles.fallback} role="status">Không phát được video…</p>}
```
```diff
// server/seed.js
- const BASE = 'https://storage.googleapis.com/gtv-videos-bucket/sample';
- videoUrl: `${BASE}/ForBiggerBlazes.mp4`
+ const MDN = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm';
+ videoUrl: MDN
```

**Kiểm chứng**
- Sau sửa layout, reel bị lỗi hiện dòng fallback thay vì màn đen → xác nhận nguyên nhân là link/codec.
- `npm run seed` lại với URL WebM → video tự phát khi reel snap vào, dừng khi lướt qua; nút điều khiển nằm trọn trong màn hình.
- Test cả Chrome và trình duyệt nhúng VS Code.

**Bài học**
Không tin link mẫu AI đưa ra — mở thử trước. Với media luôn gắn `onError` để lỗi hiện ra thay vì im lặng. Khi spec ghi "100dvh", phải xét component đó có nằm dưới phần tử khác không.

---

## #2 — Conflict marker bị commit vào Reels.module.css (EX3-T4)

**Prompt gây lỗi**
> gần xong rồi: viết public/llms.txt (api, rate limit, tool nào cần consent), đổi chỗ còn styled-components / phosphor-react sang css modules + lucide-react rồi gỡ package cũ. …

kèm vòng lặp apply + commit tự động do AI đưa:
```powershell
foreach ($s in $steps) {
  git apply --3way ".patches/$($s.p).patch"
  if ($LASTEXITCODE -ne 0) { ...; break }
  git add -A
  git commit -m $s.m
}
```

**Triệu chứng**
Vite overlay báo lỗi build:
```
[plugin:vite:css] [postcss] src/components/Reels.module.css:7:9: Unknown word theirs
```

**Root cause**
1. Patch EX3-T4 được AI sinh từ bản `Reels.css` **cũ**, trước khi mình sửa tay ở lỗi #1. Khi đổi sang `Reels.module.css`, `git apply --3way` không tự gộp được 2 thay đổi trên cùng dòng → để lại `<<<<<<< ours / ======= / >>>>>>> theirs` trong file.
2. `git apply --3way` khi có conflict vẫn có thể trả exit code mà vòng lặp không bắt được; ngay sau đó `git add -A` + `git commit` đưa luôn conflict marker vào commit. Script AI đưa không có bước kiểm tra marker trước khi commit.
3. Đổi tên class sang CSS Modules (`.reels-feed` → `.feed`, `className="reel-fallback"` → `styles.fallback`) nên phần fix cũ không khớp tên mới.

**Diff fix**
```diff
/* src/components/Reels.module.css */
- <<<<<<< ours
- .reels-feed {
-   block-size: 100%; /* lấp đầy app-main, không tràn dưới header */
- =======
- .feed {
-   block-size: 100dvh;
- >>>>>>> theirs
+ .feed {
+   block-size: 100%; /* lấp đầy app-main, không tràn dưới header */
...
- <<<<<<< ours
- .reel-error { … }
- .reel-fallback { … }
- =======
- .error { … }
- >>>>>>> theirs
+ .error { margin: 0.35rem 0 0; min-block-size: 1.2em; color: #fca5a5; font-size: 0.8rem; }
+ .fallback { position: absolute; inset: 0; display: grid; place-items: center; padding: 2rem; color: #9aa0a6; text-align: center; }
```
```diff
// src/components/ReelCard.jsx
- <p className="reel-fallback" role="status">…</p>
+ <p className={styles.fallback} role="status">…</p>
```

**Kiểm chứng**
- `git grep -nE "^(<<<<<<<|=======|>>>>>>>)"` → không còn kết quả.
- Vite build lại sạch, tab Reels chạy, fallback video vẫn hoạt động với class CSS Module mới.

**Bài học**
Sửa tay xong phải commit trước khi apply patch mới. Script commit tự động phải chặn khi còn conflict marker, ví dụ thêm trước `git commit`:
```powershell
if (git grep -nE "^(<<<<<<<|>>>>>>>)") { Write-Host "Con conflict, dung lai"; break }
```
