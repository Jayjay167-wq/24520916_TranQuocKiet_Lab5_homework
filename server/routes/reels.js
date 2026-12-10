import { Router } from 'express';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';

const router = Router();

// Express 5: lỗi async tự đi vào error handler, không cần try/catch
router.get('/', async (req, res) => {
  const reels = await EvidenceReel.find().sort({ createdAt: -1 }).limit(50).lean();
  res.json(reels);
});

router.patch('/:id/endorse', async (req, res) => {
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
