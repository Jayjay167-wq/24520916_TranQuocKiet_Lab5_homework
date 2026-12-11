import mongoose from 'mongoose';

export const PLAYERS = ['Himass', 'TanVuu'];
export const BAN_ACTIONS = ['ban', 'appeal', 'review', 'unban'];
// Mốc ban: 23/09/2026 — lưu 00:00 UTC để hiển thị đúng ngày 23/09 ở cả UTC lẫn GMT+7
export const BAN_DATE = new Date('2026-09-23T00:00:00.000Z');

const banEntrySchema = new mongoose.Schema(
  {
    at: { type: Date, required: true },
    action: { type: String, enum: BAN_ACTIONS, required: true },
    note: { type: String, trim: true, maxlength: 280 },
  },
  { _id: false },
);

const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    player: { type: String, enum: PLAYERS, required: true },
    // Vòng đấu, slug thường: 'qualifier' | 'group' | 'final'…
    stage: { type: String, required: true, trim: true, lowercase: true, match: /^[a-z0-9-]+$/ },
    fps: { type: Number, required: true, min: 0, max: 360, default: 60 },
    verticalRecoilDeg: { type: Number, required: true, min: 0, max: 90 },
    // Độ lệch handcam ↔ màn hình (ms); âm = handcam đi trước
    syncOffsetMs: { type: Number, required: true, min: -5000, max: 5000 },
    banLog: {
      type: [banEntrySchema],
      default: [],
      validate: {
        validator: (log) => log.length === 0 || log.some((e) => e.action === 'ban'),
        message: 'banLog phải có ít nhất 1 mốc "ban"',
      },
    },
    endorsements: { type: Number, default: 0, min: 0 },
    // Chữ ký kháng nghị — chỉ tăng qua POST /:id/signatures (idempotent)
    appealSignatures: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });
// Phục vụ GET /api/v2/reels?player=&stage=
evidenceReelSchema.index({ player: 1, stage: 1, createdAt: -1 });

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);
