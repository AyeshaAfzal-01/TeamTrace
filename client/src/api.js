// All calls to the Express API live here. Vite proxies /api to localhost:4000.
async function request(path, options) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed (${response.status})`);
  }
  return data;
}
const post = (body) => ({ method: 'POST', body: JSON.stringify(body) });
const put = (body) => ({ method: 'PUT', body: JSON.stringify(body) });

export const api = {
  teams: () => request('/teams'),
  team: (id) => request(`/teams/${encodeURIComponent(id)}`),
  flag: (eventId, reason) => request('/disputes', post({ eventId, reason })),
  resolve: (id, remove) => request(`/disputes/${id}/resolve`, post({ remove })),
  feedback: (id, ratings) => request(`/teams/${encodeURIComponent(id)}/feedback`, post({ ratings })),
  review: (id, body) => request(`/teams/${encodeURIComponent(id)}/review`, put(body)),
  googleStatus: () => request('/google/status'),
  disconnectGoogle: () => request('/google/disconnect', { method: 'DELETE' }),
  setGoogleDocument: (id, documentId) => request(`/google/teams/${encodeURIComponent(id)}/document`, put({ documentId })),
  syncGoogle: (id) => request(`/google/teams/${encodeURIComponent(id)}/sync`, post({})),
  googleSyncStatus: (id) => request(`/google/teams/${encodeURIComponent(id)}/sync-status`),
  googleEvidence: (id) => request(`/google/teams/${encodeURIComponent(id)}/evidence`),
};
