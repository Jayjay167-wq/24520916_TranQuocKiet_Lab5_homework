import { Router } from 'express';
import mongoose from 'mongoose';
import { EvidenceReel, PLAYERS } from '../models/EvidenceReel.js';
import { verifyFirebaseToken } from '../middleware/auth.js';

const router = Router();
const STAGE_RE = /^[a-z0-9-]+$/;

// Express 5: lỗi async tự đi vào error handler, không cần try/catch
// GET /api/v2/reels?player=Himass&stage=final
router.get('/', async (req, res) => {
  const { player, stage } = req.query;
  const filter = {};

  if (player !== undefined) {
    // ?player=a&player=b → mảng: chỉ nhận string nằm trong enum (chặn luôn kiểu NoSQL injection)
    if (typeof player !== 'string' || !PLAYERS.includes(player)) {
      return res.status(400).json({ error: `player phải là một trong: ${PLAYERS.join(', ')}` });
    }
    filter.player = player;
  }

  if (stage !== undefined) {
    const s = typeof stage === 'string' ? stage.trim().toLowerCase() : '';
    if (!STAGE_RE.test(s)) {
      return res.status(400).json({ error: 'stage không hợp lệ' });
    }
    filter.stage = s;
  }

  const reels = await EvidenceReel.find(filter)
    .select('-banLog') // banLog lấy riêng (HW2: GET /:id/ban-log)
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json(reels);
});

// GET /api/v2/reels/:id/telemetry
router.get('/:id/telemetry', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: 'Reel not found' });
  }
  const t = await EvidenceReel.findById(id)
    .select('player stage fps verticalRecoilDeg syncOffsetMs')
    .lean();
  if (!t) return res.status(404).json({ error: 'Reel not found' });
  res.json(t);
});

// GET /api/v2/reels/:id/ban-log — mốc ban/kháng nghị, sắp theo thời gian (HW2: compareBanTimeline)
router.get('/:id/ban-log', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: 'Reel not found' });
  }
  const reel = await EvidenceReel.findById(id).select('player stage banLog').lean();
  if (!reel) return res.status(404).json({ error: 'Reel not found' });
  const banLog = [...(reel.banLog ?? [])].sort((a, b) => new Date(a.at) - new Date(b.at));
  res.json({ _id: reel._id, player: reel.player, stage: reel.stage, banLog });
});

// Route GHI → bắt buộc Firebase token (HW3-T3)
router.patch('/:id/endorse', verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: 'Reel not found' });
  }
  // Atomic $inc — không read-modify-write
  const updated = await EvidenceReel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true },
  ).lean();
  if (!updated) return res.status(404).json({ error: 'Reel not found' });
  res.json(updated);
});

export default router;
