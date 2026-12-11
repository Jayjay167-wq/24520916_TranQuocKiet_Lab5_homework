import { useEffect, useState } from 'react';
import { MOCK_REELS } from '../data/reels.js';
import { getReels } from '../lib/api.js';
import ReelCard from './ReelCard.jsx';
import ReelFilters from './ReelFilters.jsx';
import styles from './Reels.module.css';

const EMPTY_FILTERS = { player: '', stage: '' };
const filterKey = ({ player, stage }) => `${player}|${stage}`;
const matches = ({ player, stage }) => (r) => (!player || r.player === player) && (!stage || r.stage === stage);

export default function ReelsFeed() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  // Kết quả gắn với key của filter đã gửi → "đang tải" = key lệch, khỏi cần state loading riêng
  const [result, setResult] = useState(null); // { key, data } | { key, error: true }

  const { player, stage } = filters;
  const key = filterKey(filters);

  // Đồng bộ với API (hệ thống ngoài): mỗi lần đổi filter → request mới,
  // cleanup abort request cũ → bấm liên tục thì chỉ request cuối còn sống
  useEffect(() => {
    const ctrl = new AbortController();
    const k = filterKey({ player, stage });
    getReels({ player, stage }, ctrl.signal)
      .then((data) => setResult({ key: k, data }))
      .catch((err) => {
        if (err.name !== 'AbortError') setResult({ key: k, error: true });
      });
    return () => ctrl.abort();
  }, [player, stage]);

  // Derived state tính trong render (không useEffect)
  const loading = result?.key !== key;
  const offline = Boolean(result?.error);
  const reels = offline || !result ? MOCK_REELS.filter(matches(filters)) : result.data;

  return (
    <section className={styles.view} aria-labelledby="reels-heading">
      {/* h2 ẩn để thứ tự heading h1 → h2 → h3 (ReelCard) không bị nhảy cấp */}
      <h2 id="reels-heading" className={styles.srOnly}>Reels bằng chứng</h2>
      <ReelFilters value={filters} onChange={setFilters} />
      {offline && (
        <p className={styles.banner} role="status">Không kết nối được API — đang dùng dữ liệu mẫu.</p>
      )}
      <div className={styles.feed} aria-busy={loading}>
        {reels.length === 0 && !loading && (
          <p className={styles.empty} role="status">Không có reel nào khớp bộ lọc.</p>
        )}
        {reels.map((reel) => (
          <ReelCard key={reel._id} reel={reel} />
        ))}
      </div>
    </section>
  );
}
