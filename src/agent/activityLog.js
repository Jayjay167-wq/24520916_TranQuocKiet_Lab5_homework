// HW2-T4: log mỗi lần tool WebMCP được gọi — external store cho useSyncExternalStore (không useEffect)
import { sanitizeUntrustedText } from './sanitize.js';

const MAX_ENTRIES = 30;

export function createActivityLog() {
  let entries = [];
  let seq = 0;
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn());

  return {
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getSnapshot: () => entries, // mảng mới mỗi lần push → so sánh tham chiếu đúng
    push(entry) {
      seq += 1;
      entries = [{ id: seq, at: Date.now(), ...entry }, ...entries].slice(0, MAX_ENTRIES);
      emit();
    },
    clear() {
      entries = [];
      emit();
    },
  };
}

export const activityLog = createActivityLog();

// Tóm tắt args để hiển thị — đã sanitize + cắt ngắn, không bao giờ chứa token
const summarizeArgs = (args) => {
  try {
    return sanitizeUntrustedText(JSON.stringify(args ?? {}), { maxLength: 120 });
  } catch {
    return '(không đọc được args)';
  }
};

const phaseOf = (err) => {
  if (err?.name === 'ToolInputError') return 'rejected';
  if (/canceled by user/i.test(err?.message ?? '')) return 'canceled';
  return 'error';
};

/** Bọc execute của tool để ghi log call → ok / rejected / canceled / error */
export function withActivity(tool, log = activityLog) {
  const readOnly = tool.annotations?.readOnlyHint === true;
  return {
    ...tool,
    async execute(args, client) {
      log.push({ tool: tool.name, readOnly, phase: 'call', detail: summarizeArgs(args) });
      try {
        const result = await tool.execute(args, client);
        log.push({ tool: tool.name, readOnly, phase: 'ok', detail: '' });
        return result;
      } catch (err) {
        log.push({
          tool: tool.name,
          readOnly,
          phase: phaseOf(err),
          detail: sanitizeUntrustedText(err?.message, { maxLength: 160 }),
        });
        throw err;
      }
    },
  };
}
