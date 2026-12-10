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
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const getReels = (signal) => request('/api/v2/reels', { signal });
export const endorseReel = (id, signal) => request(`/api/v2/reels/${id}/endorse`, { method: 'PATCH', signal });

const roomPath = (roomId) => `/api/v2/rooms/${encodeURIComponent(roomId)}/messages`;
export const getMessages = (roomId, token, signal) => request(roomPath(roomId), { token, signal });
export const postMessage = (roomId, { text, role = 'user' }, token, signal) =>
  request(roomPath(roomId), { method: 'POST', token, signal, body: { text, role } });
