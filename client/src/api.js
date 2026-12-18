// Small wrapper around fetch that throws a readable error for non-2xx responses.
const BASE = '/api/applications';

export class ApiError extends Error {
  constructor(message, details) {
    super(message);
    this.details = details || {};
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is it running on port 5000?');
  }

  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error || `Request failed (${res.status})`, body.details);
  return body;
}

export const api = {
  list: ({ status, search, sort } = {}) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (search) params.set('search', search);
    if (sort) params.set('sort', sort);
    const qs = params.toString();
    return request(qs ? `?${qs}` : '');
  },
  stats: () => request('/stats'),
  create: (data) => request('', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};

export const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
