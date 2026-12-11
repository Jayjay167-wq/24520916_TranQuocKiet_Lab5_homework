import { PLAYERS, STAGES } from '../data/reels.js';
import styles from './Reels.module.css';

const STAGE_LABELS = { qualifier: 'Vòng loại', group: 'Vòng bảng', final: 'Chung kết' };

function ChipGroup({ label, options, value, onChange, renderLabel = (o) => o }) {
  return (
    <div className={styles.chipGroup} role="group" aria-label={label}>
      {['', ...options].map((opt) => (
        <button
          key={opt || 'all'}
          type="button"
          className={styles.chip}
          aria-pressed={value === opt}
          onClick={() => onChange(opt)}
        >
          {opt ? renderLabel(opt) : 'Tất cả'}
        </button>
      ))}
    </div>
  );
}

/** Thanh lọc reels — controlled: value { player, stage }, '' = tất cả */
export default function ReelFilters({ value, onChange }) {
  return (
    <div className={styles.filters}>
      <ChipGroup
        label="Lọc theo player"
        options={PLAYERS}
        value={value.player}
        onChange={(player) => onChange({ ...value, player })}
      />
      <ChipGroup
        label="Lọc theo vòng đấu"
        options={STAGES}
        value={value.stage}
        onChange={(stage) => onChange({ ...value, stage })}
        renderLabel={(s) => STAGE_LABELS[s] ?? s}
      />
    </div>
  );
}
