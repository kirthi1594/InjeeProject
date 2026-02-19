import { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api, arr, GENRES } from '../api/api';
import { useAuth } from '../context/AuthContext';
import Topbar from '../components/Topbar';
import BookCard from '../components/BookCard';
import Spinner from '../components/Spinner';

const PAGE_SIZE = 12;

export default function Books() {
  const { isAdmin } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [view, setView] = useState('grid');

  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [sort, setSort] = useState('');

  const debounceRef = useRef(null);

  const load = useCallback(async (pg = 1) => {
    setLoading(true);
    const params = { _page: pg, _limit: PAGE_SIZE };
    if (search) params.q = search;
    if (genre) params.genre = genre;
    if (sort) {
      const [field, order] = sort.split('_');
      params._sort = field;
      params._order = order;
    }
    try {
      const res = await api.getBooks(params);
      const list = arr(res);
      setBooks(list);
      setTotal(res.total || list.length);
    } catch (e) {
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [search, genre, sort]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { setPage(1); load(1); }, 350);
  }, [search, genre, sort]);

  useEffect(() => { load(page); }, [page]);

  function reset() { setSearch(''); setGenre(''); setSort(''); }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  function Pagination() {
    if (totalPages <= 1) return null;
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
        pages.push(
          <button key={i} className={`page-btn${i === page ? ' active' : ''}`} onClick={() => { setPage(i); window.scrollTo({ top: 0 }); }}>
            {i}
          </button>
        );
      } else if (Math.abs(i - page) === 2) {
        pages.push(<span key={`e${i}`} className="page-btn" style={{ pointerEvents: 'none' }}>…</span>);
      }
    }
    return (
      <div className="pagination">
        <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹</button>
        {pages}
        <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>›</button>
      </div>
    );
  }

  return (
    <>
      <Topbar title="Browse Books" actions={
        isAdmin && <Link to="/books/new" className="btn btn-primary btn-sm">➕ Add Book</Link>
      } />
      <div className="page">
        {/* Search / Filter bar */}
        <div className="search-bar">
          <div className="search-field" style={{ flex: 2 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input className="form-control" placeholder="Search title or author…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control filter-select" value={genre} onChange={e => setGenre(e.target.value)}>
            <option value="">All Genres</option>
            {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          <select className="form-control filter-select" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="">Default</option>
            <option value="title_asc">Title A→Z</option>
            <option value="title_desc">Title Z→A</option>
            <option value="year_desc">Newest</option>
            <option value="year_asc">Oldest</option>
            <option value="price_asc">Price ↑</option>
            <option value="price_desc">Price ↓</option>
          </select>
          <button className="btn btn-secondary btn-sm" onClick={reset}>✕ Clear</button>
        </div>

        {/* Results row */}
        <div className="results-row">
          <span className="results-info">
            {!loading && `${books.length} book${books.length !== 1 ? 's' : ''}${search ? ` for "${search}"` : ''}`}
          </span>
          <div className="view-btns">
            <button className={`btn btn-sm ${view === 'grid' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setView('grid')}>⊞</button>
            <button className={`btn btn-sm ${view === 'list' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setView('list')}>☰</button>
          </div>
        </div>

        {/* Content */}
        {loading ? <Spinner /> : books.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📭</div>
            <h3>No books found</h3>
            <p>Try a different search or clear the filters.</p>
          </div>
        ) : view === 'grid' ? (
          <div className="books-grid">
            {books.map(b => <BookCard key={b.id} book={b} />)}
          </div>
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Book</th><th>Genre</th><th>Year</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {books.map(b => (
                    <tr key={b.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{b.title}</div>
                        <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>{b.author}</div>
                      </td>
                      <td>{b.genre ? <span className={`badge badge-${genreClass(b.genre)}`}>{b.genre}</span> : '—'}</td>
                      <td>{b.year || '—'}</td>
                      <td>{b.price ? `₹${b.price}` : '—'}</td>
                      <td>
                        {(() => { const [c, t] = stockBadgeClass(b.stock); return <span className={`badge ${c}`}>{t}</span>; })()}
                      </td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/books/${b.id}`} className="btn btn-secondary btn-xs">View</Link>
                        {isAdmin && <Link to={`/books/${b.id}/edit`} className="btn btn-outline btn-xs">Edit</Link>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <Pagination />
      </div>
    </>
  );
}

// inline helper used in list view
function genreClass(g) {
  const m = { Fiction:'purple','Non-Fiction':'blue',Science:'blue',History:'orange',Tech:'green' };
  return m[g] || 'gray';
}
function stockBadgeClass(s) {
  if (s <= 0) return ['badge-red','Out of Stock'];
  if (s <= 2) return ['badge-orange',`Low: ${s}`];
  return ['badge-green',`In Stock: ${s}`];
}
