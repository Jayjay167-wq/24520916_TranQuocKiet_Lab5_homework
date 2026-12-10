import { useEffect, useState } from 'react';
import { MOCK_REELS } from '../data/reels.js';
import { getReels } from '../lib/api.js';
import ReelCard from './ReelCard.jsx';
import styles from './Reels.module.css';

export default function ReelsFeed() {
  const [reels, setReels] = useState(MOCK_REELS);
  const [offline, setOffline] = useState(false);

  // Đồng bộ với API (hệ thống ngoài) → effect + AbortController
  useEffect(() => {
    const ctrl = new AbortController();
    getReels(ctrl.signal)
      .then((data) => data.length && setReels(data))
      .catch((err) => err.name !== 'AbortError' && setOffline(true));
    return () => ctrl.abort();
  }, []);

  return (
    <section className={styles.feed} aria-label="Reels bằng chứng">
      {offline && (
        <p className={styles.banner} role="status">Không kết nối được API — đang dùng dữ liệu mẫu.</p>
      )}
      {reels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} />
      ))}
    </section>
  );
}
