import { Router } from 'express';
import { Message } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/auth.js';

const router = Router();
const ROOM_RE = /^[a-z0-9-]{1,40}$/;

router.use('/:roomId/messages', verifyFirebaseToken, (req, res, next) => {
  if (!ROOM_RE.test(req.params.roomId)) return res.status(400).json({ error: 'Invalid roomId' });
  next();
});

router.get('/:roomId/messages', async (req, res) => {
  const docs = await Message.find({ roomId: req.params.roomId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json(docs.reverse());
});

// Không push ở đây — changeStream lo phần realtime
router.post('/:roomId/messages', async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ error: 'text is required' });
  const role = req.body.role === 'agent' ? 'agent' : 'user';

  const msg = await Message.create({
    roomId: req.params.roomId,
    senderUid: req.user.uid,
    senderName: req.user.name ?? req.user.email ?? 'Ẩn danh',
    role,
    text,
  });
  res.status(201).json(msg);
});

export default router;
