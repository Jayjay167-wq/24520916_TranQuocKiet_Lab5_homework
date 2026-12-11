import { useAuthUser } from '../hooks/useAuthUser.js';
import ChatWorkspace from './ChatWorkspace.jsx';
import Login from './Login.jsx';
import styles from './ChatRoom.module.css';

export default function ChatRoom() {
  const user = useAuthUser();
  return (
    <section className={styles.container} aria-label="Phòng chat">
      {user ? <ChatWorkspace user={user} /> : <Login />}
    </section>
  );
}
