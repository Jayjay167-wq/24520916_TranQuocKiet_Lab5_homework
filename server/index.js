import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import reelsRouter from './routes/reels.js';
import roomsRouter from './routes/rooms.js';
import { startMessageStream } from './changeStream.js';

const { PORT = 5000, MONGODB_URI, CLIENT_ORIGIN = 'http://localhost:5173' } = process.env;
if (!MONGODB_URI) throw new Error('Thiếu MONGODB_URI trong .env');

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/v2/reels', reelsRouter);
app.use('/api/v2/rooms', roomsRouter);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, _next) => {
  console.error(err);
  const status = err instanceof mongoose.Error.ValidationError ? 400 : 500;
  res.status(status).json({ error: status === 400 ? err.message : 'Internal server error' });
});

await mongoose.connect(MONGODB_URI);
console.log('MongoDB connected');
startMessageStream();
app.listen(PORT, () => console.log(`API http://localhost:${PORT}`));
