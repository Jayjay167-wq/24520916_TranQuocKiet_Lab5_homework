import { useState } from 'react';
import { loginWithGoogle } from '../lib/firebase.js';
import styles from './ChatRoom.module.css';

export default function Login() {
  const [error, setError] = useState(null);
  const handleLogin = async () => {
    setError(null);
    try {
      await loginWithGoogle();
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') setError('Đăng nhập thất bại, thử lại.');
    }
  };
  return (
    <div className={styles.login}>
      <p>Đăng nhập để vào phòng chat.</p>
      <button type="button" className={styles.primaryBtn} onClick={handleLogin}>
        Đăng nhập với Google
      </button>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </div>
  );
}
