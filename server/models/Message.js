import mongoose from 'mongoose';
import { ROOM_IDS } from '../lib/rooms.js';

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, trim: true, enum: ROOM_IDS },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, enum: ['user', 'agent', 'moderator'], default: 'user' },
    text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
  },
  { timestamps: true },
);

messageSchema.index({ roomId: 1, createdAt: -1 });

export const Message = mongoose.model('Message', messageSchema);
