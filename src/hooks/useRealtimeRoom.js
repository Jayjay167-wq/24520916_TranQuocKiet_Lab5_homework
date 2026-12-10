import { useEffect } from 'react';
import Pusher from 'pusher-js';
import { useAppDispatch } from '../context/useApp.js';
import { ACTIONS } from '../context/appReducer.js';

export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!roomId) return;
    const pusher = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    });
    const channelName = `room-${roomId}`;
    const channel = pusher.subscribe(channelName);
    channel.bind('new-message', (msg) => dispatch({ type: ACTIONS.APPEND_MESSAGE, payload: msg }));

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch]); // KHÔNG có messages → không reconnect mỗi tin
}
