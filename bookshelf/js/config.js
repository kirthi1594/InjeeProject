// ===== API CONFIGURATION =====
const API_BASE = 'http://localhost:4125';

// ===== AUTH HELPERS =====
const Auth = {
  getUser() {
    try { return JSON.parse(localStorage.getItem('bm_user') || 'null'); } catch { return null; }
  },
  getToken() {
    return localStorage.getItem('bm_token') || null;
  },
  isLoggedIn() {
    return !!this.getUser();
  },
  isAdmin() {
    const u = this.getUser();
    return u && u.role === 'admin';
  },
  setSession(user, token) {
    localStorage.setItem('bm_user', JSON.stringify(user));
    if (token) localStorage.setItem('bm_token', token);
  },
  clear() {
    localStorage.removeItem('bm_user');
    localStorage.removeItem('bm_token');
  },
  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = 'auth.html';
      return false;
    }
    return true;
  },
  requireAdmin() {
    if (!this.isLoggedIn()) { window.location.href = 'auth.html'; return false; }
    if (!this.isAdmin()) { Toast.show('Admin access required', 'error'); return false; }
    return true;
  }
};

// ===== TOAST NOTIFICATIONS =====
const Toast = {
  container: null,
  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },
  show(msg, type = 'success', duration = 3500) {
    this.init();
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<span>${icons[type] || '✅'}</span><span class="toast-msg">${msg}</span><span class="toast-close" onclick="this.parentElement.remove()">×</span>`;
    this.container.appendChild(t);
    setTimeout(() => t.remove(), duration);
  }
};

// ===== HTTP HELPER =====
async function http(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = Auth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${API_BASE}${path}`, opts);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = data.message || data.error || `Error ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

// ===== API CALLS =====
const API = {
  // Books
  getBooks(params = {}) {
    const q = new URLSearchParams(params).toString();
    return http('GET', `/books${q ? '?' + q : ''}`);
  },
  getBook(id) { return http('GET', `/books/${id}`); },
  createBook(data) { return http('POST', '/books', data); },
  updateBook(id, data) { return http('PUT', `/books/${id}`, data); },
  deleteBook(id) { return http('DELETE', `/books/${id}`); },

  // Users
  register(data) { return http('POST', '/users', data); },
  login(data) { return http('POST', '/auth/login', data); },
  getUser(id) { return http('GET', `/users/${id}`); },

  // Borrows
  getBorrows(params = {}) {
    const q = new URLSearchParams(params).toString();
    return http('GET', `/borrows${q ? '?' + q : ''}`);
  },
  createBorrow(data) { return http('POST', '/borrows', data); },
  updateBorrow(id, data) { return http('PUT', `/borrows/${id}`, data); },
};

// ===== SIDEBAR & NAV HELPERS =====
function renderSidebar(activePage) {
  const user = Auth.getUser();
  if (!user) return;

  const isAdmin = user.role === 'admin';
  const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';

  const adminLinks = isAdmin ? `
    <span class="nav-section">Admin</span>
    <a href="book-form.html" class="nav-link ${activePage === 'add-book' ? 'active' : ''}">
      <span class="nav-icon">➕</span> Add Book
    </a>
    <a href="borrows.html" class="nav-link ${activePage === 'borrows' ? 'active' : ''}">
      <span class="nav-icon">📋</span> Borrow Manager
    </a>
  ` : `
    <span class="nav-section">My Account</span>
    <a href="my-borrows.html" class="nav-link ${activePage === 'my-borrows' ? 'active' : ''}">
      <span class="nav-icon">📖</span> My Borrows
    </a>
  `;

  return `
    <div class="sidebar-brand">
      <span class="brand-icon">📚</span> BookShelf
    </div>
    <nav class="sidebar-nav">
      <span class="nav-section">Main</span>
      <a href="index.html" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">
        <span class="nav-icon">🏠</span> Dashboard
      </a>
      <a href="books.html" class="nav-link ${activePage === 'books' ? 'active' : ''}">
        <span class="nav-icon">📚</span> Browse Books
      </a>
      ${adminLinks}
    </nav>
    <div class="sidebar-footer">
      <div class="user-info">
        <div class="user-avatar">${initials}</div>
        <div>
          <div class="user-name">${user.name || user.email}</div>
          <div class="user-role">${user.role}</div>
        </div>
      </div>
      <button class="btn-logout" onclick="logout()">🚪 Sign Out</button>
    </div>
  `;
}

function logout() {
  Auth.clear();
  window.location.href = 'auth.html';
}

function initPage(activePage, title) {
  // Inject sidebar
  const sidebarEl = document.getElementById('sidebar');
  if (sidebarEl) sidebarEl.innerHTML = renderSidebar(activePage);

  // Set topbar title
  const titleEl = document.getElementById('page-title');
  if (titleEl) titleEl.textContent = title;

  // Redirect if not logged in
  Auth.requireAuth();
}

// ===== GENRE COLORS =====
const GENRE_BADGE = {
  Fiction: 'badge-purple',
  'Non-Fiction': 'badge-blue',
  Science: 'badge-blue',
  History: 'badge-orange',
  Tech: 'badge-green',
  Other: 'badge-gray',
};

function genreBadge(genre) {
  const cls = GENRE_BADGE[genre] || 'badge-gray';
  return `<span class="badge ${cls}">${genre || 'Unknown'}</span>`;
}

function stockBadge(stock) {
  if (stock <= 0) return `<span class="badge badge-red">Out of Stock</span>`;
  if (stock <= 2) return `<span class="badge badge-orange">Low: ${stock}</span>`;
  return `<span class="badge badge-green">In Stock: ${stock}</span>`;
}

function formatDate(str) {
  if (!str) return '—';
  return new Date(str).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
