import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, arr, formatDate, stockBadgeClass } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Topbar from '../components/Topbar';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';

export default function Dashboard() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState({ books: '—', users: '—', borrowed: '—', returned: '—' });
  const [recent, setRecent] = useState([]);
  const [activeBorrows, setActiveBorrows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [booksRes, usersRes, borrowsRes] = await Promise.all([
          api.getBooks(), api.getUsers(), api.getBorrows()
        ]);
        const books = arr(booksRes);
        const users = arr(usersRes);
        const borrows = arr(borrowsRes);

        setStats({
          books: books.length,
          users: users.length,
          borrowed: borrows.filter(b => b.status === 'borrowed').length,
          returned: borrows.filter(b => b.status === 'returned').length,
        });
        setRecent([...books].reverse().slice(0, 6));
        setActiveBorrows(borrows.filter(b => b.status === 'borrowed').slice(0, 6));
      } catch (e) {
        toast('Failed to load dashboard: ' + e.message, 'error');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <>
      <Topbar title="Dashboard" actions={
        <Link to="/books" className="btn btn-primary btn-sm">📚 Browse Books</Link>
      } />
      <div className="page">
        {/* Stats */}
        <div className="stats-grid">
          <StatCard icon="📚" value={stats.books} label="Total Books" color="blue" />
          <StatCard icon="👤" value={stats.users} label="Registered Users" color="green" />
          <StatCard icon="📖" value={stats.borrowed} label="Currently Borrowed" color="orange" />
          <StatCard icon="✅" value={stats.returned} label="Total Returned" color="purple" />
        </div>

        <div className="two-col">
          {/* Recent Books */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">📘 Recently Added</span>
              <Link to="/books" className="btn btn-secondary btn-sm">View All</Link>
            </div>
            <div className="card-body" style={{ padding: '8px 20px' }}>
              {loading ? <Spinner text="" /> : recent.length === 0 ? (
                <div className="empty"><div className="empty-icon">📭</div><p>No books yet.</p></div>
              ) : recent.map(b => {
                const [cls, txt] = stockBadgeClass(b.stock);
                return (
                  <div key={b.id} className="recent-item">
                    <Link to={`/books/${b.id}`} className="recent-thumb">
                      {b.cover_url
                        ? <img src={b.cover_url} alt={b.title} onError={e => e.target.style.display = 'none'} />
                        : '📗'}
                    </Link>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Link to={`/books/${b.id}`} style={{ fontWeight: 600, fontSize: '.9rem', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</Link>
                      <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>{b.author}</div>
                    </div>
                    <span className={`badge ${cls}`}>{txt}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Borrows */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">📖 Active Borrows</span>
              <Link to={isAdmin ? '/borrows' : '/my-borrows'} className="btn btn-secondary btn-sm">
                {isAdmin ? 'Manage' : 'My Borrows'}
              </Link>
            </div>
            <div className="card-body" style={{ padding: '8px 20px' }}>
              {loading ? <Spinner text="" /> : activeBorrows.length === 0 ? (
                <div className="empty"><div className="empty-icon">🎉</div><p>No active borrows.</p></div>
              ) : activeBorrows.map(b => (
                <div key={b.id} className="recent-item">
                  <div className="recent-thumb">📖</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '.88rem' }}>Book #{b.book_id}</div>
                    <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>
                      User #{b.user_id} · {formatDate(b.borrow_date)}
                    </div>
                  </div>
                  <span className="badge badge-orange">Borrowed</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions (admin) */}
        {isAdmin && (
          <div className="card mt-4">
            <div className="card-header"><span className="card-title">⚡ Quick Actions</span></div>
            <div className="card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/books/new" className="btn btn-primary">➕ Add New Book</Link>
              <Link to="/borrows" className="btn btn-secondary">📋 Manage Borrows</Link>
              <Link to="/books" className="btn btn-secondary">📚 All Books</Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
