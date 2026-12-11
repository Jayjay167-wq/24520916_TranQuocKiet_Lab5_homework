// Danh sách room hợp lệ — phải khớp server/lib/rooms.js (server mới là nơi chặn thật)
export const ROOMS = [
  { id: 'appeal-hub', name: 'Community Appeal Hub' },
  { id: 'hen-ho-nhung-khong-yeu', name: 'Hẹn Hò Nhưng Không Yêu' },
];
export const ROOM_IDS = ROOMS.map((r) => r.id);
