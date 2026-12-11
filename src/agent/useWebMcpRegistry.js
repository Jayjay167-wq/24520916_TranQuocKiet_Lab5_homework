import { useEffect } from 'react';
import { createAppeal, getReelBanLog, getReelTelemetry } from '../lib/api.js';
import { auth } from '../lib/firebase.js';
import { createReadTools, registerTools } from './webmcpRegistry.js';
import { createAppealTool } from './appealTool.js';
import { withActivity } from './activityLog.js';

const api = { getReelTelemetry, getReelBanLog };
const getToken = () => auth.currentUser?.getIdToken() ?? null;

/** Đăng ký tool Evidence Copilot khi mount, gỡ hết khi unmount (không để ghost tool) */
export function useWebMcpRegistry() {
  useEffect(() => {
    if (!('modelContext' in navigator)) return; // trình duyệt chưa hỗ trợ WebMCP (và không có dev shim)
    const mc = navigator.modelContext;
    const tools = [
      ...createReadTools({ api }),
      createAppealTool({
        createAppeal,
        getToken,
        fallbackRequestUserInteraction: mc.requestUserInteraction?.bind(mc),
      }),
    ];
    return registerTools(mc, tools.map((tool) => withActivity(tool))); // HW2-T4: log mỗi lần gọi
  }, []);
}
