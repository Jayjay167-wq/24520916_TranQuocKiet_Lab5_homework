import { describe, it, expect, vi } from 'vitest';
import { createModelContext } from './mcpShim.js';

describe('mcpShim', () => {
  it('register / unregister không để lại ghost tool', () => {
    const mc = createModelContext();
    mc.registerTool({ name: 'a', execute: async () => 1 });
    expect(() => mc.registerTool({ name: 'a', execute: async () => 1 })).toThrow();
    mc.unregisterTool('a');
    expect(mc.listTools()).toHaveLength(0);
  });

  it('user huỷ consent → throw, không chạy request', async () => {
    const mc = createModelContext();
    const send = vi.fn();
    mc.registerTool({
      name: 'write',
      async execute(args, client) {
        const ok = await client.requestUserInteraction(() => false);
        if (!ok) throw new Error('Action canceled by user');
        send();
      },
    });
    await expect(mc.callTool('write')).rejects.toThrow('canceled');
    expect(send).not.toHaveBeenCalled();
  });
});
