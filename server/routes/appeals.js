import { Router } from 'express';
import mongoose from 'mongoose';
import { Appeal } from '../models/Appeal.js';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { verifyFirebaseToken } from '../middleware/auth.js';

const router = Router();
const ALLOWED = new Set(['reelId', 'player', 'title', 'summary']);

// POST /api/v2/appeals — tạo bản nháp (status luôn 'draft', author lấy từ token, không tin body)
router.post('/', verifyFirebaseToken, async (req, res) => {
  const body = req.body ?? {};
  const unknown = Object.keys(body).filter((k) => !ALLOWED.has(k));
  if (unknown.length) return res.status(400).json({ error: `Field không cho phép: ${unknown.join(', ')}` });

  const { reelId, player, title, summary } = body;
  if (typeof reelId !== 'string' || !mongoose.isValidObjectId(reelId)) {
    return res.status(400).json({ error: 'reelId không hợp lệ' });
  }
  const reel = await EvidenceReel.findById(reelId).select('player').lean();
  if (!reel) return res.status(404).json({ error: 'Reel not found' });
  if (reel.player !== player) return res.status(400).json({ error: 'player không khớp với reel' });

  // Validator của schema lo độ dài / kiểu → ValidationError → 400 qua error handler
  const appeal = await Appeal.create({
    reelId,
    player,
    title,
    summary,
    status: 'draft',
    authorUid: req.user.uid,
    source: 'agent',
  });
  res.status(201).json({ _id: appeal._id, status: appeal.status, reelId: appeal.reelId, createdAt: appeal.createdAt });
});

export default router;
