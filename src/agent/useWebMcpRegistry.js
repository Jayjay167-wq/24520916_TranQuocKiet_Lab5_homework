import { useEffect } from 'react';
import { getReelBanLog, getReelTelemetry } from '../lib/api.js';
import { createReadTools, registerTools } from './webmcpRegistry.js';

const api = { getReelTelemetry, getReelBanLog };

/** Đăng ký tool Evidence Copilot khi mount, gỡ hết khi unmount (không để ghost tool) */
export function useWebMcpRegistry() {
  useEffect(() => {
    if (!('modelContext' in navigator)) return; // trình duyệt chưa hỗ trợ WebMCP (và không có dev shim)
    const tools = createReadTools({ api });
    return registerTools(navigator.modelContext, tools);
  }, []);
}
