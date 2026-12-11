import { telemetryStatus } from '../lib/telemetry.js';
import styles from './Reels.module.css';

// Ticker thuần CSS @keyframes — thay react-ticker / MUI v4
// Ngưỡng badge dùng chung với RecoilTelemetryHud (src/lib/telemetry.js)

export default function TelemetryTicker({ fps, verticalRecoilDeg }) {
  const state = telemetryStatus(fps);
  const text = `FPS ${fps.toFixed(1)} · RECOIL ${verticalRecoilDeg.toFixed(1)}° · STATUS ${state}`;
  return (
    <div className={`${styles.ticker} ${styles[state.toLowerCase()]}`}>
      <span className={styles.srOnly}>Telemetry: {text}</span>
      {/* Lặp 2 lần để translate -50% liền mạch */}
      <div className={styles.track} aria-hidden="true">
        <span>{text} ·&nbsp;</span>
        <span>{text} ·&nbsp;</span>
      </div>
    </div>
  );
}
