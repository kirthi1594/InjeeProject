import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, arr, formatDate, stockBadgeClass } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Topbar from '../components/Topbar';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';

export default function MyBorrows() {
  const { user } = useAuth();
  const toast = useToast();
  const [borrows, setBorrows] = useState([]);
  const [booksMap, setBooksMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  async function load() {
    setLoading(true);
    try {
      const [borrowsRes, booksRes] = await Promise.all([
        api.getBorrows({ user_id: user.id }),
        api.getBooks(),
      ]);
      let bArr = arr(borrowsRes).filter(b => String(b.user_id) === String(user.id));
      if (statusFilter) bArr = bArr.filter(b => b.status === statusFilter);
      setBorrows(bArr);
      const bm = {}; arr(booksRes).forEach(b => bm[b.id] = b);
      setBooksMap(bm);
    } catch (e) {
      toast('Failed: ' + e.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [statusFilter]);

  async function handleReturn(borrowId) {
    if (!confirm('Mark as returned?')) return;
    try {
      await api.updateBorrow(borrowId, { status: 'returned', return_date: new Date().toISOString().split('T')[0] });
      toast('Returned successfully!', 'success');
      load();
    } catch (e) {
      toast('Failed: ' + e.message, 'error');
    }
  }

  const active = borrows.filter(b => b.status === 'borrowed').length;
  const returned = borrows.filter(b => b.status === 'returned').length;

  return (
    <>
      <Topbar title="My Borrows" actions={
        <Link to="/books" className="btn btn-primary btn-sm">📚 Browse Books</Link>
      } />
      <div className="page">
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
          <StatCard icon="📖" value={active} label="Currently Borrowed" color="orange" />
          <StatCard icon="✅" value={returned} label="Returned" color="green" />
          <StatCard icon="📊" value={borrows.length} label="Total Borrowed" color="blue" />
        </div>

        <div className="search-bar">
          <select className="form-control filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All</option>
            <option value="borrowed">Active</option>
            <option value="returned">Returned</option>
          </select>
          <button className="btn btn-secondary btn-sm" onClick={load}>🔄 Refresh</button>
        </div>

        {loading ? <Spinner /> : borrows.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📭</div>
            <h3>No borrows yet</h3>
            <p>Browse our collection and borrow a book!</p>
            <Link to="/books" className="btn btn-primary mt-4">📚 Browse Books</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 16 }}>
            {borrows.map(b => {
              const book = booksMap[b.book_id];
              const isActive = b.status === 'borrowed';
              return (
                <div key={b.id} className="borrow-card">
                  <div className="borrow-card-inner">
                    <div className="borrow-thumb">
                      {book?.cover_url
                        ? <img src={book.cover_url} alt={book.title} onError={e => e.target.style.display = 'none'} />
                        : '📗'}
                    </div>
                    <div className="borrow-info">
                      <div className="borrow-title">
                        {book
                          ? <Link to={`/books/${book.id}`}>{book.title}</Link>
                          : `Book #${b.book_id}`}
                      </div>
                      <div className="borrow-author">{book ? `by ${book.author}` : ''}</div>
                      <div className="borrow-dates">
                        <span>📅 {formatDate(b.borrow_date)}</span>
                        {b.return_date && <span>📦 {formatDate(b.return_date)}</span>}
                      </div>
                      <div className="borrow-footer">
                        {isActive
                          ? <span className="badge badge-orange">📖 Active</span>
                          : <span className="badge badge-green">✅ Returned</span>}
                        {isActive && (
                          <button className="btn btn-success btn-xs" onClick={() => handleReturn(b.id)}>
                            Return
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
