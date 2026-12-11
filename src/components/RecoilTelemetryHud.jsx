import { useId, useMemo } from 'react';
import { calcZoneDelta, telemetryStatus, ZONES, DEFAULT_ZONE } from '../lib/telemetry.js';
import styles from './RecoilTelemetryHud.module.css';

const fmt = (n, digits = 1) => (Number.isFinite(n) ? n.toFixed(digits) : '—');
const signed = (n, digits = 1) => (Number.isFinite(n) ? `${n > 0 ? '+' : ''}${n.toFixed(digits)}` : '—');

/**
 * HUD telemetry đè lên reel (góc trên-trái, chừa cột nút bên phải).
 * props: telemetry { fps, verticalRecoilDeg, syncOffsetMs }, zone ('SEA' | 'KR' | 'NA'), onZoneChange?
 */
export default function RecoilTelemetryHud({ telemetry, zone = DEFAULT_ZONE, onZoneChange }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry ?? {};
  const selectId = useId();

  // Badge: phép so sánh rẻ → tính thẳng lúc render, không useEffect / useState
  const status = telemetryStatus(fps);

  const regionalVariance = useMemo(() => calcZoneDelta(verticalRecoilDeg, zone), [verticalRecoilDeg, zone]);

  return (
    <section className={styles.hud} aria-label="Telemetry recoil">
      <div className={styles.head}>
        <span className={`${styles.badge} ${styles[status.toLowerCase()]}`}>{status}</span>
        {onZoneChange && (
          <>
            <label htmlFor={selectId} className={styles.srOnly}>Server giải đấu</label>
            <select
              id={selectId}
              className={styles.zone}
              value={regionalVariance.zone}
              onChange={(e) => onZoneChange(e.target.value)}
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </>
        )}
      </div>

      <dl className={styles.stats}>
        <div><dt>FPS</dt><dd>{fmt(fps)}</dd></div>
        <div><dt>Recoil</dt><dd>{fmt(verticalRecoilDeg)}°</dd></div>
        <div><dt>Sync</dt><dd>{signed(syncOffsetMs, 0)} ms</dd></div>
      </dl>

      <p className={styles.variance}>
        Δ {regionalVariance.zone} ({fmt(regionalVariance.baselineDeg)}°):{' '}
        <strong>{signed(regionalVariance.deltaDeg)}°</strong>
        {regionalVariance.deltaPct !== null && <> ({signed(regionalVariance.deltaPct)}%)</>}
      </p>
    </section>
  );
}
