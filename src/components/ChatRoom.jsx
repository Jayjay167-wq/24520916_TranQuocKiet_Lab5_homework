import { useEffect, useId, useState } from 'react';
import { useAppState, useAppDispatch } from '../context/useApp.js';
import { ACTIONS } from '../context/appReducer.js';
import { useAuthUser } from '../hooks/useAuthUser.js';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import { getMessages, postMessage } from '../lib/api.js';
import { logout } from '../lib/firebase.js';
import { ROOMS } from '../data/rooms.js';
import Login from './Login.jsx';
import { LogOut, SendHorizontal } from 'lucide-react';
import styles from './ChatRoom.module.css';

function Room({ user }) {
  const { roomId, messages } = useAppState();
  const dispatch = useAppDispatch();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const inputId = useId();

  useRealtimeRoom(roomId);

  // Tải lịch sử khi đổi room (đồng bộ API) — có AbortController
  useEffect(() => {
    const ctrl = new AbortController();
    user
      .getIdToken()
      .then((token) => getMessages(roomId, token, ctrl.signal))
      .then((data) => dispatch({ type: ACTIONS.SET_MESSAGES, payload: data }))
      .catch((err) => err.name !== 'AbortError' && setError('Không tải được tin nhắn.'));
    return () => ctrl.abort();
  }, [roomId, user, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || sending) return;
    setSending(true);
    setError(null);
    try {
      const token = await user.getIdToken();
      await postMessage(roomId, { text: value }, token);
      setText(''); // tin sẽ về qua Pusher
    } catch {
      setError('Gửi thất bại, thử lại.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={styles.room}>
      <div className={styles.toolbar}>
        <label>
          <span className={styles.srOnly}>Chọn phòng</span>
          <select
            className={styles.select}
            value={roomId}
            onChange={(e) => dispatch({ type: ACTIONS.SET_ROOM, payload: e.target.value })}
          >
            {ROOMS.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </label>
        <span className={styles.user}>{user.displayName ?? user.email}</span>
        <button type="button" className={styles.ghostBtn} onClick={logout} aria-label="Đăng xuất">
          <LogOut aria-hidden="true" size={18} />
        </button>
      </div>

      <ul className={styles.messages} aria-live="polite" aria-label="Tin nhắn">
        {messages.map((m) => (
          <li key={m._id} className={m.senderUid === user.uid ? `${styles.bubble} ${styles.mine}` : styles.bubble}>
            <span className={styles.meta}>
              {m.senderName}
              {m.role === 'agent' && <span className={styles.badge}>agent</span>}
            </span>
            {m.text}
          </li>
        ))}
      </ul>

      {error && <p role="alert" className={styles.error}>{error}</p>}

      <form className={styles.composer} onSubmit={handleSubmit}>
        <label htmlFor={inputId} className={styles.srOnly}>Nội dung tin nhắn</label>
        <input
          id={inputId}
          className={styles.input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          autoComplete="off"
          placeholder="Nhập tin nhắn…"
        />
        <button type="submit" className={styles.primaryBtn} disabled={sending || !text.trim()} aria-label="Gửi tin nhắn">
          <SendHorizontal aria-hidden="true" size={20} />
        </button>
      </form>
    </div>
  );
}

export default function ChatRoom() {
  const user = useAuthUser();
  return (
    <section className={styles.container} aria-label="Phòng chat">
      {user ? <Room user={user} /> : <Login />}
    </section>
  );
}
