import { useEffect } from 'react';
import { useAppDispatch } from '../context/useApp.js';
import { ACTIONS } from '../context/appReducer.js';
import { ROOM_IDS } from '../data/rooms.js';
import { getPusher } from '../lib/pusherClient.js';
import { subscribeRoom } from '../lib/roomChannel.js';

export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();

  // Đồng bộ với hệ thống ngoài (Pusher). Đổi room → cleanup unsubscribe channel cũ, effect mới subscribe channel mới.
  // Dùng chung 1 client → không mở WebSocket mới, không disconnect khi đổi room.
  useEffect(() => {
    if (!ROOM_IDS.includes(roomId)) return;
    const onMessage = (msg) => dispatch({ type: ACTIONS.APPEND_MESSAGE, payload: msg });
    return subscribeRoom(getPusher(), roomId, onMessage);
  }, [roomId, dispatch]); // KHÔNG có messages → không subscribe lại mỗi tin
}
