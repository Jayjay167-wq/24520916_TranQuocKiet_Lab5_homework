import { useEffect, useId, useRef, useState } from 'react';
import { LogOut, Menu, SendHorizontal, X } from 'lucide-react';
import { useAppState, useAppDispatch } from '../context/useApp.js';
import { ACTIONS } from '../context/appReducer.js';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import { getMessages, postMessage } from '../lib/api.js';
import { logout } from '../lib/firebase.js';
import { ROOMS } from '../data/rooms.js';
import '../styles/ChatWorkspace.css';

/**
 * Workspace chat nhiều room. Layout do container query quyết định (không đo bằng JS):
 *  - container ≥ 600px: cột danh sách room cố định bên trái
 *  - container < 600px: danh sách room thành drawer, mở/đóng bằng nút có aria-expanded
 */
export default function ChatWorkspace({ user }) {
  const { roomId, messages } = useAppState();
  const dispatch = useAppDispatch();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toggleRef = useRef(null);
  const drawerId = useId();
  const headingId = useId();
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

  const activeRoom = ROOMS.find((r) => r.id === roomId) ?? ROOMS[0];

  const selectRoom = (id) => {
    setError(null);
    dispatch({ type: ACTIONS.SET_ROOM, payload: id });
    setDrawerOpen(false);
  };

  // Esc đóng drawer và trả focus về nút toggle
  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && drawerOpen) {
      setDrawerOpen(false);
      toggleRef.current?.focus();
    }
  };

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
    <div className="chat-ws" onKeyDown={handleKeyDown}>
      <div className="chat-ws__layout" data-drawer={drawerOpen ? 'open' : 'closed'}>
        <div className="chat-ws__bar">
          <button
            ref={toggleRef}
            type="button"
            className="chat-ws__toggle"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={() => setDrawerOpen((open) => !open)}
          >
            {drawerOpen ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
            <span>Danh sách phòng</span>
          </button>
        </div>

        <nav id={drawerId} className="chat-ws__rooms" aria-label="Danh sách phòng chat">
          <ul className="chat-ws__room-list">
            {ROOMS.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  className="chat-ws__room"
                  aria-current={r.id === roomId ? 'true' : undefined}
                  onClick={() => selectRoom(r.id)}
                >
                  {r.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <section className="chat-ws__main" aria-labelledby={headingId}>
          <header className="chat-ws__header">
            <h2 id={headingId} className="chat-ws__title">{activeRoom.name}</h2>
            <span className="chat-ws__user">{user.displayName ?? user.email}</span>
            <button type="button" className="chat-ws__icon-btn" onClick={logout} aria-label="Đăng xuất">
              <LogOut aria-hidden="true" size={18} />
            </button>
          </header>

          <ul className="chat-ws__messages" aria-live="polite" aria-label={`Tin nhắn trong ${activeRoom.name}`}>
            {messages.length === 0 && <li className="chat-ws__empty">Chưa có tin nhắn nào.</li>}
            {messages.map((m) => (
              <li
                key={m._id}
                className={m.senderUid === user.uid ? 'chat-ws__bubble chat-ws__bubble--mine' : 'chat-ws__bubble'}
              >
                <span className="chat-ws__meta">
                  {m.senderName}
                  {m.role === 'agent' && <span className="chat-ws__badge">agent</span>}
                </span>
                {m.text}
              </li>
            ))}
          </ul>

          {error && <p role="alert" className="chat-ws__error">{error}</p>}

          <form className="chat-ws__composer" onSubmit={handleSubmit}>
            <label htmlFor={inputId} className="chat-ws__sr-only">Nội dung tin nhắn</label>
            <input
              id={inputId}
              className="chat-ws__input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={1000}
              autoComplete="off"
              placeholder={`Nhắn vào ${activeRoom.name}…`}
            />
            <button
              type="submit"
              className="chat-ws__send"
              disabled={sending || !text.trim()}
              aria-label="Gửi tin nhắn"
            >
              <SendHorizontal aria-hidden="true" size={20} />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
