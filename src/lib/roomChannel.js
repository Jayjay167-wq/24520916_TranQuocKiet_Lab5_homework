// Logic thuần cho kênh realtime theo room — không import pusher-js → test được trong Node

export const channelForRoom = (roomId) => `room-${roomId}`;
export const MESSAGE_EVENT = 'new-message';

/** Singleton lười: chỉ gọi factory lần đầu, các lần sau trả lại đúng instance đó */
export function createSingleton(factory) {
  let instance = null;
  return {
    get: () => (instance ??= factory()),
    peek: () => instance,
  };
}

/**
 * Subscribe channel của 1 room trên client Pusher DÙNG CHUNG.
 * Trả về cleanup: unbind đúng handler + unsubscribe channel — KHÔNG disconnect socket.
 */
export function subscribeRoom(pusher, roomId, onMessage) {
  const name = channelForRoom(roomId);
  const channel = pusher.subscribe(name);
  channel.bind(MESSAGE_EVENT, onMessage);
  return () => {
    channel.unbind(MESSAGE_EVENT, onMessage);
    pusher.unsubscribe(name);
  };
}
