import { useAppState, useAppDispatch } from '../context/useApp.js';
import { ACTIONS } from '../context/appReducer.js';

export const TABS = [
  { id: 'evidence', label: 'Evidence' },
  { id: 'reels', label: 'Reels' },
  { id: 'chat', label: 'Chat' },
];

export default function TabBar() {
  const { activeTab } = useAppState();
  const dispatch = useAppDispatch();

  return (
    <div className="tab-bar" role="tablist" aria-label="Khu vực">
      {TABS.map(({ id, label }) => {
        const selected = activeTab === id;
        return (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`panel-${id}`}
            className={selected ? 'tab active' : 'tab'}
            onClick={() => dispatch({ type: ACTIONS.SET_TAB, payload: id })}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
