import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { loadServiceAccount } from '../lib/serviceAccount.js';

if (!getApps().length) {
  const { credential, source } = loadServiceAccount();
  initializeApp({ credential: cert(credential) });
  console.log(`Firebase Admin: service account từ ${source === 'env' ? 'FIREBASE_SERVICE_ACCOUNT_JSON' : 'file'}`);
}

// Mọi route GHI phải đi qua middleware này: thiếu / sai / hết hạn token → 401
export async function verifyFirebaseToken(req, res, next) {
  const header = req.headers.authorization ?? '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }
  try {
    req.user = await getAuth().verifyIdToken(header.slice(7));
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}
