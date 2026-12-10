import { useMemo } from 'react';
import { useAppState } from '../context/useApp.js';
import FilterBar from './FilterBar.jsx';
import Pagination from './Pagination.jsx';
import './EvidenceGrid.css';

function EvidenceCard({ clip }) {
  return (
    <li className="evidence-card">
      <span className={`tag tag-${clip.tag}`}>{clip.tag}</span>
      <h3>{clip.title}</h3>
      <p>{clip.player} · {clip.date}</p>
    </li>
  );
}

// Derived state thuần trong render — 0 useEffect
export default function EvidenceGrid() {
  const { evidenceList, filterTag, currentPage, pageSize } = useAppState();

  const filtered = useMemo(
    () => (filterTag === 'all' ? evidenceList : evidenceList.filter((e) => e.tag === filterTag)),
    [evidenceList, filterTag],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const visible = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  );

  return (
    <section className="evidence-container" aria-labelledby="evidence-heading">
      <h2 id="evidence-heading">
        Kho bằng chứng <span className="count">({filtered.length})</span>
      </h2>
      <FilterBar />
      {visible.length === 0 ? (
        <p className="empty">Không có clip nào.</p>
      ) : (
        <ul className="grid-layout">
          {visible.map((clip) => (
            <EvidenceCard key={clip._id} clip={clip} />
          ))}
        </ul>
      )}
      <Pagination currentPage={page} totalPages={totalPages} />
    </section>
  );
}
