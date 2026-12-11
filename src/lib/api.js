const BASE = import.meta.env.VITE_API_URL ?? '';

async function request(path, { method = 'GET', signal, token, body } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE}${path}`, {
    method,
    signal,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    // Giữ status + body để caller phân biệt 409 (đã ký) / 401 / 404…
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    err.body = await res.json().catch(() => null);
    throw err;
  }
  return res.json();
}

// filters: { player?, stage? } — bỏ qua giá trị rỗng; signal để huỷ request cũ khi đổi filter
export const getReels = ({ player, stage } = {}, signal) => {
  const qs = new URLSearchParams();
  if (player) qs.set('player', player);
  if (stage) qs.set('stage', stage);
  const query = qs.toString() ? `?${qs}` : '';
  return request(`/api/v2/reels${query}`, { signal });
};
export const endorseReel = (id, token, signal) =>
  request(`/api/v2/reels/${id}/endorse`, { method: 'PATCH', token, signal });
export const signAppeal = (id, token, signal) =>
  request(`/api/v2/reels/${id}/signatures`, { method: 'POST', token, signal });

const reelPath = (id, sub) => `/api/v2/reels/${encodeURIComponent(id)}/${sub}`;
export const getReelTelemetry = (id, signal) => request(reelPath(id, 'telemetry'), { signal });
export const getReelBanLog = (id, signal) => request(reelPath(id, 'ban-log'), { signal });
export const createAppeal = (body, token, signal) =>
  request('/api/v2/appeals', { method: 'POST', token, signal, body });

const roomPath = (roomId) => `/api/v2/rooms/${encodeURIComponent(roomId)}/messages`;
export const getMessages = (roomId, token, signal) => request(roomPath(roomId), { token, signal });
export const postMessage = (roomId, { text, role = 'user' }, token, signal) =>
  request(roomPath(roomId), { method: 'POST', token, signal, body: { text, role } });
