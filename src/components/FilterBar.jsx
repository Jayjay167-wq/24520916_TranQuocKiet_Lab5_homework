import { useMemo } from 'react';
import { useAppState, useAppDispatch } from '../context/useApp.js';
import { ACTIONS } from '../context/appReducer.js';

export default function FilterBar() {
  const { evidenceList, filterTag } = useAppState();
  const dispatch = useAppDispatch();
  const tags = useMemo(() => ['all', ...new Set(evidenceList.map((e) => e.tag))], [evidenceList]);

  return (
    <div className="filter-bar" role="group" aria-label="Lọc theo tag">
      {tags.map((tag) => (
        <button
          key={tag}
          type="button"
          className="chip"
          aria-pressed={filterTag === tag}
          onClick={() => dispatch({ type: ACTIONS.SET_FILTER, payload: tag })}
        >
          {tag === 'all' ? 'Tất cả' : tag}
        </button>
      ))}
    </div>
  );
}
