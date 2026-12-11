// Room hợp lệ — nguồn sự thật phía server (FE: src/data/rooms.js phải khớp)
export const ROOM_IDS = Object.freeze(['appeal-hub', 'hen-ho-nhung-khong-yeu']);

export const isValidRoom = (roomId) => typeof roomId === 'string' && ROOM_IDS.includes(roomId);

/** Pipeline change stream: chỉ tin MỚI (insert) của room hợp lệ */
export const messageStreamPipeline = (roomIds = ROOM_IDS) => [
  { $match: { operationType: 'insert', 'fullDocument.roomId': { $in: [...roomIds] } } },
];
