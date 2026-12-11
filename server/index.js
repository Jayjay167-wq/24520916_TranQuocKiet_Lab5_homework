import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import reelsRouter from './routes/reels.js';
import roomsRouter from './routes/rooms.js';
import signaturesRouter from './routes/signatures.js';
import appealsRouter from './routes/appeals.js';
import { AppealSignature } from './models/AppealSignature.js';
import { startMessageStream } from './changeStream.js';
import { rateLimit } from './middleware/rateLimit.js';

const { PORT = 5000, MONGODB_URI, CLIENT_ORIGIN = 'http://localhost:5173' } = process.env;
if (!MONGODB_URI) throw new Error('Thiếu MONGODB_URI trong .env');

// CLIENT_ORIGIN có thể là danh sách, cách nhau bằng dấu phẩy (vd domain Vercel + localhost)
const allowedOrigins = CLIENT_ORIGIN.split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const app = express();
// Render đặt app sau 1 reverse proxy → tin X-Forwarded-For đúng 1 hop: req.ip = IP thật
// (rate limit + voterHash theo IP mới đúng; không để 'true' vì client tự giả header được)
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
// 100 req/phút/IP cho toàn bộ /api/v2 (health không tính). RATE_LIMIT_MAX chỉ để chỉnh khi chạy test tải
app.use('/api/v2', rateLimit({ max: Number(process.env.RATE_LIMIT_MAX) || 100 }));

app.use('/api/v2/reels/:id/signatures', signaturesRouter);
app.use('/api/v2/reels', reelsRouter);
app.use('/api/v2/rooms', roomsRouter);
app.use('/api/v2/appeals', appealsRouter);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, _next) => {
  console.error(err);
  // ValidationError → 400; lỗi 4xx của body-parser (JSON hỏng 400, body > 32kb 413) giữ nguyên status
  const clientStatus = Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : null;
  const status = err instanceof mongoose.Error.ValidationError ? 400 : (clientStatus ?? 500);
  res.status(status).json({ error: status < 500 ? err.message : 'Internal server error' });
});

await mongoose.connect(MONGODB_URI);
console.log('MongoDB connected');
// Đợi unique index { reelId, voterHash } build xong rồi mới nhận request,
// nếu không 50 request đầu tiên có thể lọt trùng trước khi index tồn tại
await AppealSignature.init();
startMessageStream();
app.listen(PORT, () => console.log(`API http://localhost:${PORT}`));
