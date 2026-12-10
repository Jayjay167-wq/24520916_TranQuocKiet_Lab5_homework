// Mock reels cho FE khi chưa có backend — _id dạng ObjectId
const CLIPS = [
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
];

export const MOCK_REELS = [
  { title: 'Himass — Handcam POV, Erangel', fps: 60, verticalRecoilDeg: 14.2 },
  { title: 'TanVuu — Spray M416, Miramar', fps: 59.6, verticalRecoilDeg: 12.8 },
  { title: 'Himass — Beryl full-auto, Taego', fps: 57.3, verticalRecoilDeg: 16.1 },
  { title: 'TanVuu — Handcam POV, Sanhok', fps: 53.9, verticalRecoilDeg: 13.5 },
].map((r, i) => ({
  _id: `6650b1c2d3e4f5a6b7c8d9e${i}`,
  videoUrl: CLIPS[i % CLIPS.length],
  endorsements: 0,
  ...r,
}));
