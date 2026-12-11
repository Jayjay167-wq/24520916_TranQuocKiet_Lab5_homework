import { Message } from './models/Message.js';
import { pusher } from './lib/pusher.js';
import { isValidRoom, messageStreamPipeline } from './lib/rooms.js';

// Cần MongoDB replica set (Atlas có sẵn). Chỉ đẩy tin của room hợp lệ (lọc ở pipeline + kiểm lại trước khi trigger)
export function startMessageStream({ retryMs = 2000 } = {}) {
  let resumeToken;

  const open = () => {
    const stream = Message.watch(messageStreamPipeline(), {
      ...(resumeToken && { resumeAfter: resumeToken }),
    });

    stream.on('change', async (change) => {
      resumeToken = change._id;
      const doc = change.fullDocument;
      if (!isValidRoom(doc?.roomId)) return; // phòng hờ: pipeline đổi / dữ liệu cũ
      try {
        await pusher.trigger(`room-${doc.roomId}`, 'new-message', {
          _id: doc._id.toString(),
          roomId: doc.roomId,
          senderUid: doc.senderUid,
          senderName: doc.senderName,
          role: doc.role,
          text: doc.text,
          createdAt: doc.createdAt,
        });
      } catch (err) {
        console.error('Pusher trigger lỗi:', err.message);
      }
    });

    stream.on('error', async (err) => {
      console.error('Change stream lỗi, mở lại sau', retryMs, 'ms:', err.message);
      await stream.close().catch(() => {});
      setTimeout(open, retryMs);
    });
  };

  open();
}
