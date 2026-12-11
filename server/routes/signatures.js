import { Router } from 'express';
import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import { AppealSignature } from '../models/AppealSignature.js';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { verifyFirebaseToken } from '../middleware/auth.js';

// Mount tại /api/v2/reels/:id/signatures → cần mergeParams để đọc :id
const router = Router({ mergeParams: true });

// '::ffff:127.0.0.1' và '127.0.0.1' là cùng một máy → chuẩn hoá để hash ổn định
const clientIp = (req) => (req.ip ?? req.socket.remoteAddress ?? '').replace(/^::ffff:/, '');
export const voterHashOf = (ip, uid) => createHash('sha256').update(ip + uid).digest('hex');

const currentCount = async (id) =>
  (await EvidenceReel.findById(id).select('appealSignatures').lean())?.appealSignatures ?? 0;

// POST /api/v2/reels/:id/signatures — idempotent: insert chữ ký TRƯỚC, thành công mới $inc
router.post('/', verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id) || !(await EvidenceReel.exists({ _id: id }))) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  const voterHash = voterHashOf(clientIp(req), req.user.uid);
  try {
    await AppealSignature.create({ reelId: id, voterHash });
  } catch (err) {
    // E11000 duplicate key: đã ký rồi → 409, KHÔNG $inc
    if (err?.code === 11000) {
      return res.status(409).json({
        error: 'Bạn đã ký kháng nghị này rồi',
        alreadySigned: true,
        appealSignatures: await currentCount(id),
      });
    }
    throw err; // Express 5 chuyển sang error handler
  }

  const updated = await EvidenceReel.findByIdAndUpdate(
    id,
    { $inc: { appealSignatures: 1 } },
    { new: true },
  )
    .select('appealSignatures')
    .lean();

  if (!updated) {
    // Reel bị xoá giữa chừng → gỡ chữ ký vừa chèn để không mồ côi
    await AppealSignature.deleteOne({ reelId: id, voterHash });
    return res.status(404).json({ error: 'Reel not found' });
  }
  res.status(201).json({ signed: true, appealSignatures: updated.appealSignatures });
});

export default router;
