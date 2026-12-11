import mongoose from 'mongoose';

// 1 chữ ký / (reel, người ký). Chống trùng bằng unique index ở tầng DB, không check-then-insert
const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvidenceReel', required: true },
    // sha256(ip + uid) dạng hex — không lưu IP/uid thô
    voterHash: { type: String, required: true, match: /^[a-f0-9]{64}$/ },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature = mongoose.model('AppealSignature', appealSignatureSchema);
