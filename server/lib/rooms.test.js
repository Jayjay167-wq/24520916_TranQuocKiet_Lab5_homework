import { describe, it, expect } from 'vitest';
import { ROOM_IDS, isValidRoom, messageStreamPipeline } from './rooms.js';
import { ROOM_IDS as CLIENT_ROOM_IDS } from '../../src/data/rooms.js';

describe('server rooms', () => {
  it('đúng 2 room và khớp với danh sách phía FE', () => {
    expect([...ROOM_IDS]).toEqual(['appeal-hub', 'hen-ho-nhung-khong-yeu']);
    expect(CLIENT_ROOM_IDS).toEqual([...ROOM_IDS]);
  });

  it('isValidRoom chặn room lạ / room cũ / kiểu sai', () => {
    expect(isValidRoom('appeal-hub')).toBe(true);
    expect(isValidRoom('hen-ho')).toBe(false);
    expect(isValidRoom('room-x')).toBe(false);
    expect(isValidRoom(['appeal-hub'])).toBe(false);
  });

  it('pipeline change stream chỉ lấy insert của room hợp lệ', () => {
    expect(messageStreamPipeline()).toEqual([
      { $match: { operationType: 'insert', 'fullDocument.roomId': { $in: ['appeal-hub', 'hen-ho-nhung-khong-yeu'] } } },
    ]);
  });
});
