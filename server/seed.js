import mongoose from 'mongoose';
import { EvidenceReel, BAN_DATE } from './models/EvidenceReel.js';

// WebM (VP9) phát được cả trên Chrome lẫn trình duyệt nhúng VS Code; muốn dùng clip riêng thì bỏ vào public/videos rồi đổi thành '/videos/x.mp4'
const MDN = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm';

const banLog = (player) => [
  { at: BAN_DATE, action: 'ban', note: `Khoá tài khoản ${player} — nghi dùng macro giảm giật` },
  { at: new Date('2026-09-25T00:00:00.000Z'), action: 'appeal', note: 'Nộp handcam POV kháng nghị' },
];

// fps phủ đủ 3 badge của HW1-T2, kể cả biên 59.4 và 55
const reels = [
  { title: 'Himass — Handcam POV, Erangel', player: 'Himass', stage: 'qualifier', fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 12 },
  { title: 'Himass — Beryl full-auto, Taego', player: 'Himass', stage: 'group', fps: 57.3, verticalRecoilDeg: 16.1, syncOffsetMs: 48 },
  { title: 'Himass — AKM tap-fire, Vikendi', player: 'Himass', stage: 'group', fps: 59.4, verticalRecoilDeg: 15.0, syncOffsetMs: -8 },
  { title: 'Himass — Final circle, Erangel', player: 'Himass', stage: 'final', fps: 54.6, verticalRecoilDeg: 17.4, syncOffsetMs: 135 },
  { title: 'TanVuu — Spray M416, Miramar', player: 'TanVuu', stage: 'qualifier', fps: 59.6, verticalRecoilDeg: 12.8, syncOffsetMs: 6 },
  { title: 'TanVuu — Handcam POV, Sanhok', player: 'TanVuu', stage: 'group', fps: 53.9, verticalRecoilDeg: 13.5, syncOffsetMs: 162 },
  { title: 'TanVuu — ACE32 spray, Deston', player: 'TanVuu', stage: 'final', fps: 55, verticalRecoilDeg: 14.7, syncOffsetMs: -41 },
  { title: 'TanVuu — Groza close range, Miramar', player: 'TanVuu', stage: 'final', fps: 60, verticalRecoilDeg: 11.9, syncOffsetMs: 3 },
].map((r) => ({ ...r, videoUrl: MDN, banLog: banLog(r.player) }));

await mongoose.connect(process.env.MONGODB_URI);
await EvidenceReel.deleteMany({});
await EvidenceReel.syncIndexes(); // tạo index { player, stage, createdAt }
const docs = await EvidenceReel.insertMany(reels);
console.log(`Seeded ${docs.length} reels`, {
  Himass: docs.filter((d) => d.player === 'Himass').length,
  TanVuu: docs.filter((d) => d.player === 'TanVuu').length,
});
await mongoose.disconnect();
