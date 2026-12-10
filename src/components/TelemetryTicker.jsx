import styles from './Reels.module.css';

// Ticker thuần CSS @keyframes — thay react-ticker / MUI v4
const status = (fps) => (fps >= 59.4 ? 'NOMINAL' : fps >= 55 ? 'MARGINAL' : 'DESYNC');

export default function TelemetryTicker({ fps, verticalRecoilDeg }) {
  const state = status(fps);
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
