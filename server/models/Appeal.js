import mongoose from 'mongoose';

export const APPEAL_STATUSES = ['draft', 'submitted'];

const appealSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvidenceReel', required: true, index: true },
    player: { type: String, enum: ['Himass', 'TanVuu'], required: true },
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
    summary: { type: String, required: true, trim: true, minlength: 20, maxlength: 2000 },
    // API chỉ tạo bản nháp; chuyển 'submitted' là bước của người dùng (ngoài phạm vi HW2)
    status: { type: String, enum: APPEAL_STATUSES, default: 'draft' },
    authorUid: { type: String, required: true, index: true },
    source: { type: String, enum: ['user', 'agent'], default: 'agent' },
  },
  { timestamps: true },
);

export const Appeal = mongoose.model('Appeal', appealSchema);
