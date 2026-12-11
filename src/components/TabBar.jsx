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
  const select = (id) => dispatch({ type: ACTIONS.SET_TAB, payload: id });

  // Mẫu ARIA tabs: ←/→/Home/End chuyển tab, roving tabindex (chỉ tab đang chọn nằm trong thứ tự Tab)
  const handleKeyDown = (e) => {
    const i = TABS.findIndex((t) => t.id === activeTab);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const tab = TABS[(next + TABS.length) % TABS.length];
    select(tab.id);
    document.getElementById(`tab-${tab.id}`)?.focus();
  };

  return (
    <div className="tab-bar" role="tablist" aria-label="Khu vực" onKeyDown={handleKeyDown}>
      {TABS.map(({ id, label }) => {
        const selected = activeTab === id;
        return (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            // Chỉ panel của tab đang chọn được render → aria-controls chỉ trỏ tới id có thật
            aria-controls={selected ? `panel-${id}` : undefined}
            tabIndex={selected ? 0 : -1}
            className={selected ? 'tab active' : 'tab'}
            onClick={() => select(id)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
