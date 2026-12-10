import { memo } from 'react';
import { useAppDispatch } from '../context/useApp.js';
import { ACTIONS } from '../context/appReducer.js';

function Pagination({ currentPage, totalPages }) {
  const dispatch = useAppDispatch();
  if (totalPages <= 1) return null;
  const go = (p) => dispatch({ type: ACTIONS.SET_PAGE, payload: p });
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="pagination" aria-label="Phân trang">
      <button type="button" onClick={() => go(currentPage - 1)} disabled={currentPage === 1} aria-label="Trang trước">‹</button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => go(p)}
          aria-current={p === currentPage ? 'page' : undefined}
          aria-label={`Trang ${p}`}
        >
          {p}
        </button>
      ))}
      <button type="button" onClick={() => go(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Trang sau">›</button>
    </nav>
  );
}

export default memo(Pagination);
