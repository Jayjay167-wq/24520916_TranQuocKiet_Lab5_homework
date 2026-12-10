import mongoose from 'mongoose';
import { EvidenceReel } from './models/EvidenceReel.js';

// WebM (VP9) phát được cả trên Chrome lẫn trình duyệt nhúng VS Code; muốn dùng clip riêng thì bỏ vào public/videos rồi đổi thành '/videos/x.mp4'
const MDN = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm';
const reels = [
  { title: 'Himass — Handcam POV, Erangel', videoUrl: MDN, fps: 60, verticalRecoilDeg: 14.2 },
  { title: 'TanVuu — Spray M416, Miramar', videoUrl: MDN, fps: 59.6, verticalRecoilDeg: 12.8 },
  { title: 'Himass — Beryl full-auto, Taego', videoUrl: MDN, fps: 57.3, verticalRecoilDeg: 16.1 },
  { title: 'TanVuu — Handcam POV, Sanhok', videoUrl: MDN, fps: 53.9, verticalRecoilDeg: 13.5 },
];

await mongoose.connect(process.env.MONGODB_URI);
await EvidenceReel.deleteMany({});
const docs = await EvidenceReel.insertMany(reels);
console.log(`Seeded ${docs.length} reels`);
await mongoose.disconnect();
