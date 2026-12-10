// Mock 20 clip bằng chứng — _id dạng ObjectId (24 hex) để giống Mongo
const TAGS = ['aimbot', 'wallhack', 'recoil', 'speedhack'];
const PLAYERS = ['Himass', 'TanVuu', 'ZuzuVN', 'ShadowKr', 'Lynx_07'];
const MAPS = ['Erangel', 'Miramar', 'Sanhok', 'Vikendi', 'Taego'];

export const MOCK_EVIDENCE = Array.from({ length: 20 }, (_, i) => {
  const n = i + 1;
  return {
    _id: `65f0a1b2c3d4e5f6a7b8c9${String(n).padStart(2, '0')}`,
    title: `Clip #${String(n).padStart(2, '0')} — ${MAPS[i % MAPS.length]}`,
    tag: TAGS[i % TAGS.length],
    player: PLAYERS[i % PLAYERS.length],
    date: `2026-11-${String(n).padStart(2, '0')}`,
  };
});
