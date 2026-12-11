import Pusher from 'pusher-js';
import { createSingleton } from './roomChannel.js';

// 1 Pusher client (= 1 WebSocket) cho cả app. Đổi room chỉ subscribe/unsubscribe channel.
const pusherSingleton = createSingleton(
  () =>
    new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    }),
);

export const getPusher = pusherSingleton.get;
