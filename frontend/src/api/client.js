const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Erreur serveur (${res.status})`);
  }
  return data;
}

export const api = {
  getCatalog: () => request('/catalog'),
  getLegalFree: ({ region = 'FR', type = 'all', genre = '' } = {}) => {
    const params = new URLSearchParams({ region, type });
    if (genre && genre !== 'Tout') params.set('genre', genre);
    return request(`/legal-free?${params.toString()}`);
  },
  getMedia: (id, region = 'FR') =>
    request(`/media/${encodeURIComponent(id)}?region=${encodeURIComponent(region)}`),
  search: (q) => request(`/search?q=${encodeURIComponent(q)}`),
  getTmdbTrending: () => request('/tmdb/trending'),

  me: () => request('/auth/me'),
  login: (identifier, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ identifier, password }) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),

  getWatchlist: () => request('/library/watchlist'),
  toggleWatchlist: (mediaId) =>
    request(`/library/watchlist/${encodeURIComponent(mediaId)}`, { method: 'POST' }),
  getProgress: () => request('/library/progress'),
  saveProgress: (mediaId, payload) =>
    request(`/library/progress/${encodeURIComponent(mediaId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  addSource: (mediaId, payload) =>
    request(`/admin/media/${encodeURIComponent(mediaId)}/sources`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  deleteSource: (mediaId, sourceId) =>
    request(`/admin/media/${encodeURIComponent(mediaId)}/sources/${encodeURIComponent(sourceId)}`, {
      method: 'DELETE'
    })
};
