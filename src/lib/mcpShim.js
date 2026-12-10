// Shim tối giản navigator.modelContext cho DEV khi trình duyệt chưa hỗ trợ WebMCP.
// Thử trong console:  navigator.modelContext.listTools()
//                     await navigator.modelContext.callTool('searchEvidenceClips', { player: 'Himass' })

export function createModelContext({ confirm = (msg) => window.confirm(msg) } = {}) {
  const tools = new Map();

  // Real WebMCP: client.requestUserInteraction(callback) → trả kết quả callback
  const requestUserInteraction = async (arg) =>
    typeof arg === 'function' ? arg() : confirm(arg?.prompt ?? arg?.reason ?? 'Xác nhận thao tác?');

  const client = { requestUserInteraction };

  return {
    __shim: true,
    registerTool(tool) {
      if (!tool?.name || typeof tool.execute !== 'function') throw new TypeError('Tool cần name và execute');
      if (tools.has(tool.name)) throw new Error(`Tool "${tool.name}" đã được đăng ký`);
      tools.set(tool.name, tool);
    },
    unregisterTool(name) {
      tools.delete(name);
    },
    requestUserInteraction,
    listTools() {
      return [...tools.values()].map(({ name, description, inputSchema, annotations }) => ({
        name,
        description,
        inputSchema,
        annotations,
      }));
    },
    async callTool(name, args = {}) {
      const tool = tools.get(name);
      if (!tool) throw new Error(`Không có tool "${name}"`);
      return tool.execute(args, client);
    },
  };
}

if (import.meta.env?.DEV && typeof navigator !== 'undefined' && !('modelContext' in navigator)) {
  Object.defineProperty(navigator, 'modelContext', { value: createModelContext(), configurable: true });
  console.info('[mcpShim] navigator.modelContext (dev shim) đã sẵn sàng');
}
