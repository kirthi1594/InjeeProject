const BASE = 'http://localhost:4125/api';

function getToken() {
  return localStorage.getItem('bm_token');
}

async function http(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || data.error || `Error ${res.status}`);
  }
  return data;
}

export const api = {
  // ── Books ──
  getBooks(params = {})   { const q = new URLSearchParams(params).toString(); return http('GET', `/books${q ? '?' + q : ''}`); },
  getBook(id)             { return http('GET', `/books/${id}`); },
  createBook(data)        { return http('POST', '/books', data); },
  updateBook(id, data)    { return http('PUT', `/books/${id}`, data); },
  deleteBook(id)          { return http('DELETE', `/books/${id}`); },

  // ── Users / Auth ──
  register(data)          { return http('POST', '/users', data); },
  async login({ email, password }) {
    const res = await http('GET', '/users');
    const users = Array.isArray(res) ? res : (res?.data || []);
    const match = users.find(u => u.email === email && u.password === password);
    if (!match) throw new Error('Invalid email or password.');
    return match;
  },
  getUsers()              { return http('GET', '/users'); },
  getUser(id)             { return http('GET', `/users/${id}`); },

  // ── Borrows ──
  getBorrows(params = {}) { const q = new URLSearchParams(params).toString(); return http('GET', `/borrows${q ? '?' + q : ''}`); },
  createBorrow(data)      { return http('POST', '/borrows', data); },
  updateBorrow(id, data)  { return http('PUT', `/borrows/${id}`, data); },
};

// helpers
export function arr(res) { return Array.isArray(res) ? res : (res?.data || []); }

export const GENRES = ['Fiction', 'Non-Fiction', 'Science', 'History', 'Tech', 'Other'];

export const GENRE_BADGE = {
  Fiction: 'badge-purple', 'Non-Fiction': 'badge-blue',
  Science: 'badge-blue', History: 'badge-orange',
  Tech: 'badge-green', Other: 'badge-gray',
};

export function genreClass(g) { return GENRE_BADGE[g] || 'badge-gray'; }

export function stockBadgeClass(s) {
  if (s <= 0) return ['badge-red', 'Out of Stock'];
  if (s <= 2) return ['badge-orange', `Low: ${s}`];
  return ['badge-green', `In Stock: ${s}`];
}

export function formatDate(str) {
  if (!str) return '—';
  return new Date(str).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function initials(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
}
