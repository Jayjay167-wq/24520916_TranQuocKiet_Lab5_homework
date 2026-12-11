import { describe, it, expect, vi } from 'vitest';
import { createSingleton, subscribeRoom, channelForRoom, MESSAGE_EVENT } from './roomChannel.js';
import { ROOM_IDS } from '../data/rooms.js';

function fakePusher() {
  const channels = new Map();
  return {
    channels,
    subscribe: vi.fn((name) => {
      const ch = { name, bind: vi.fn(), unbind: vi.fn() };
      channels.set(name, ch);
      return ch;
    }),
    unsubscribe: vi.fn((name) => channels.delete(name)),
    disconnect: vi.fn(),
  };
}

describe('1 Pusher client dùng chung', () => {
  it('createSingleton chỉ tạo client 1 lần', () => {
    const factory = vi.fn(() => ({}));
    const s = createSingleton(factory);
    expect(s.peek()).toBe(null);
    const a = s.get();
    expect(s.get()).toBe(a);
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('đổi room 20 lần: chỉ subscribe/unsubscribe channel, không disconnect', () => {
    const pusher = fakePusher();
    const handler = vi.fn();
    let cleanup = () => {};
    for (let i = 0; i < 20; i++) {
      cleanup();
      cleanup = subscribeRoom(pusher, ROOM_IDS[i % 2], handler);
      expect(pusher.channels.size).toBe(1); // luôn chỉ 1 channel đang mở
    }
    cleanup();
    expect(pusher.subscribe).toHaveBeenCalledTimes(20);
    expect(pusher.unsubscribe).toHaveBeenCalledTimes(20);
    expect(pusher.disconnect).not.toHaveBeenCalled();
    expect(pusher.channels.size).toBe(0);
  });

  it('cleanup unbind đúng handler của event new-message', () => {
    const pusher = fakePusher();
    const handler = vi.fn();
    const cleanup = subscribeRoom(pusher, 'appeal-hub', handler);
    const ch = pusher.channels.get(channelForRoom('appeal-hub'));
    expect(ch.bind).toHaveBeenCalledWith(MESSAGE_EVENT, handler);
    cleanup();
    expect(ch.unbind).toHaveBeenCalledWith(MESSAGE_EVENT, handler);
  });
});
