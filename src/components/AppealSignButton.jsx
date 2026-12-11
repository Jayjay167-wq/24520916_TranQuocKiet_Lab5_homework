import { useEffect, useRef, useState } from 'react';
import { PenLine } from 'lucide-react';
import { useAuthUser } from '../hooks/useAuthUser.js';
import { signAppeal } from '../lib/api.js';
import reelStyles from './Reels.module.css';
import styles from './AppealSignButton.module.css';

/** Nút ký kháng nghị (idempotent) — nằm trong cột điều khiển bên phải của ReelCard */
export default function AppealSignButton({ reelId, initialCount = 0 }) {
  const user = useAuthUser();
  const [count, setCount] = useState(initialCount);
  const [signed, setSigned] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState('');
  const ctrlRef = useRef(null);

  // Hủy request đang bay khi unmount
  useEffect(() => () => ctrlRef.current?.abort(), []);

  const handleSign = async () => {
    if (pending || signed) return;
    if (!user) {
      setNotice('Đăng nhập (tab Chat) để ký kháng nghị.');
      return;
    }
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    setPending(true);
    setNotice('');
    try {
      const token = await user.getIdToken();
      const res = await signAppeal(reelId, token, ctrl.signal);
      setCount(res.appealSignatures); // số từ server, không tự +1
      setSigned(true);
      setNotice('Đã ký kháng nghị. Cảm ơn bạn!');
    } catch (err) {
      if (err.name === 'AbortError') return;
      if (err.status === 409) {
        setSigned(true);
        if (Number.isFinite(err.body?.appealSignatures)) setCount(err.body.appealSignatures);
        setNotice('Bạn đã ký rồi.');
      } else if (err.status === 401) {
        setNotice('Phiên đăng nhập hết hạn, đăng nhập lại.');
      } else {
        setNotice('Ký thất bại, thử lại.');
      }
    } finally {
      if (!ctrl.signal.aborted) setPending(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={`${reelStyles.btn} ${reelStyles.endorse}`}
        aria-label={signed ? `Bạn đã ký kháng nghị, hiện có ${count} chữ ký` : `Ký kháng nghị, hiện có ${count} chữ ký`}
        aria-disabled={pending || signed}
        onClick={handleSign}
      >
        <PenLine aria-hidden="true" size={20} />
        <span className={reelStyles.count} aria-hidden="true">{count}</span>
      </button>
      {/* Live region luôn có mặt, chỉ đổi nội dung → screen reader đọc được */}
      <p className={notice ? styles.notice : styles.noticeHidden} role="status">{notice}</p>
    </div>
  );
}
