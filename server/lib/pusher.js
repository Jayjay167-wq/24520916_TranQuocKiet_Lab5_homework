import Pusher from 'pusher';

const { PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER } = process.env;
if (!PUSHER_APP_ID || !PUSHER_KEY || !PUSHER_SECRET) {
  throw new Error('Thiếu PUSHER_APP_ID / PUSHER_KEY / PUSHER_SECRET trong .env');
}

export const pusher = new Pusher({
  appId: PUSHER_APP_ID,
  key: PUSHER_KEY,
  secret: PUSHER_SECRET,
  cluster: PUSHER_CLUSTER ?? 'ap1',
  useTLS: true,
});
