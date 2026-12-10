import { Message } from './models/Message.js';
import { pusher } from './lib/pusher.js';

// Cần MongoDB replica set (Atlas có sẵn)
export function startMessageStream({ retryMs = 2000 } = {}) {
  let resumeToken;

  const open = () => {
    const stream = Message.watch([{ $match: { operationType: 'insert' } }], {
      ...(resumeToken && { resumeAfter: resumeToken }),
    });

    stream.on('change', async (change) => {
      resumeToken = change._id;
      const doc = change.fullDocument;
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
