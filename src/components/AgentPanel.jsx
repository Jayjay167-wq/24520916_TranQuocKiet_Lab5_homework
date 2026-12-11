import { useSyncExternalStore } from 'react';
import { activityLog } from '../agent/activityLog.js';
import styles from './AgentPanel.module.css';

const PHASE_LABEL = { call: 'gọi', ok: 'xong', rejected: 'input sai', canceled: 'user huỷ', error: 'lỗi' };
const timeFmt = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/** Panel nhỏ "Agent activity" — demo dual-interface: người dùng thấy agent đang gọi tool gì */
export default function AgentPanel() {
  const entries = useSyncExternalStore(activityLog.subscribe, activityLog.getSnapshot);
  const writes = entries.filter((e) => !e.readOnly && e.phase === 'call').length; // derived, tính trong render

  return (
    <aside className={styles.panel} aria-label="Agent activity">
      <details>
        <summary className={styles.summary}>
          Agent activity <span className={styles.count}>{entries.length}</span>
          {writes > 0 && <span className={styles.writes}>{writes} lệnh ghi</span>}
        </summary>
        <div className={styles.body}>
          {entries.length === 0 ? (
            <p className={styles.empty}>Chưa có tool nào được gọi. Thử trong console: navigator.modelContext.listTools()</p>
          ) : (
            <ol className={styles.list} aria-live="polite">
              {entries.map((e) => (
                <li key={e.id} className={styles.item}>
                  <time dateTime={new Date(e.at).toISOString()}>{timeFmt.format(e.at)}</time>
                  <code>{e.tool}</code>
                  <span className={`${styles.phase} ${styles[e.phase]}`}>{PHASE_LABEL[e.phase] ?? e.phase}</span>
                  {!e.readOnly && <span className={styles.rw}>ghi</span>}
                  {e.detail && <span className={styles.detail}>{e.detail}</span>}
                </li>
              ))}
            </ol>
          )}
          {entries.length > 0 && (
            <button type="button" className={styles.clear} onClick={activityLog.clear}>
              Xoá log
            </button>
          )}
        </div>
      </details>
    </aside>
  );
}
