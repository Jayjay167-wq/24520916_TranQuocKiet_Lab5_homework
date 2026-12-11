import { describe, it, expect } from 'vitest';
import { loadServiceAccount, parseServiceAccount } from './serviceAccount.js';

const SA = { project_id: 'demo', client_email: 'svc@demo.iam.gserviceaccount.com', private_key: '-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----\\n' };
const noFiles = { exists: () => false, read: () => '' };

describe('loadServiceAccount', () => {
  it('ưu tiên FIREBASE_SERVICE_ACCOUNT_JSON (chuỗi JSON) và đổi \\n về xuống dòng thật', () => {
    const { credential, source } = loadServiceAccount({ env: { FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify(SA) }, ...noFiles });
    expect(source).toBe('env');
    expect(credential.private_key).toContain('\nABC\n');
  });

  it('nhận cả dạng base64', () => {
    const b64 = Buffer.from(JSON.stringify(SA)).toString('base64');
    expect(loadServiceAccount({ env: { FIREBASE_SERVICE_ACCOUNT_JSON: b64 }, ...noFiles }).credential.project_id).toBe('demo');
  });

  it('fallback file server/serviceAccount.json khi không có env', () => {
    const out = loadServiceAccount({
      env: {},
      serverDir: '/srv',
      exists: (p) => p.replace(/\\/g, '/').endsWith('/srv/serviceAccount.json'),
      read: () => JSON.stringify(SA),
    });
    expect(out.source).toBe('file');
    expect(out.credential.client_email).toBe(SA.client_email);
  });

  it('không có env lẫn file → lỗi rõ ràng', () => {
    expect(() => loadServiceAccount({ env: {}, ...noFiles })).toThrow('FIREBASE_SERVICE_ACCOUNT_JSON');
  });

  it('JSON hỏng → lỗi KHÔNG chứa nội dung key', () => {
    let msg = '';
    try {
      parseServiceAccount('{"private_key":"SECRET-XYZ"', 'ENV');
    } catch (e) {
      msg = e.message;
    }
    expect(msg).toContain('không phải JSON hợp lệ');
    expect(msg).not.toContain('SECRET-XYZ');
  });

  it('thiếu field → báo tên field', () => {
    expect(() => parseServiceAccount(JSON.stringify({ project_id: 'x' }))).toThrow('client_email');
  });
});
