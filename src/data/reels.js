// Mock reels cho FE khi chưa có backend — khớp server/seed.js, _id dạng ObjectId
// Dùng cùng link WebM với seed (link gtv-videos-bucket cũ đã chết, xem AI_FAILURE_AUDIT #1)
const MDN = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm';

export const PLAYERS = ['Himass', 'TanVuu'];
export const STAGES = ['qualifier', 'group', 'final'];

export const MOCK_REELS = [
  { title: 'Himass — Handcam POV, Erangel', player: 'Himass', stage: 'qualifier', fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 12 },
  { title: 'Himass — Beryl full-auto, Taego', player: 'Himass', stage: 'group', fps: 57.3, verticalRecoilDeg: 16.1, syncOffsetMs: 48 },
  { title: 'Himass — AKM tap-fire, Vikendi', player: 'Himass', stage: 'group', fps: 59.4, verticalRecoilDeg: 15.0, syncOffsetMs: -8 },
  { title: 'Himass — Final circle, Erangel', player: 'Himass', stage: 'final', fps: 54.6, verticalRecoilDeg: 17.4, syncOffsetMs: 135 },
  { title: 'TanVuu — Spray M416, Miramar', player: 'TanVuu', stage: 'qualifier', fps: 59.6, verticalRecoilDeg: 12.8, syncOffsetMs: 6 },
  { title: 'TanVuu — Handcam POV, Sanhok', player: 'TanVuu', stage: 'group', fps: 53.9, verticalRecoilDeg: 13.5, syncOffsetMs: 162 },
  { title: 'TanVuu — ACE32 spray, Deston', player: 'TanVuu', stage: 'final', fps: 55, verticalRecoilDeg: 14.7, syncOffsetMs: -41 },
  { title: 'TanVuu — Groza close range, Miramar', player: 'TanVuu', stage: 'final', fps: 60, verticalRecoilDeg: 11.9, syncOffsetMs: 3 },
].map((r, i) => ({
  _id: `6650b1c2d3e4f5a6b7c8d9e${i}`,
  videoUrl: MDN,
  endorsements: 0,
  appealSignatures: 0,
  ...r,
}));
