import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, arr, formatDate } from '../api/api';
import { useToast } from '../context/ToastContext';
import Topbar from '../components/Topbar';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';

export default function Borrows() {
  const toast = useToast();
  const [borrows, setBorrows] = useState([]);
  const [booksMap, setBooksMap] = useState({});
  const [usersMap, setUsersMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const [returnModal, setReturnModal] = useState(null); // { id, title }
  const [returnDate, setReturnDate] = useState('');
  const [returning, setReturning] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const [borrowsRes, booksRes, usersRes] = await Promise.all([
        api.getBorrows(params),
        api.getBooks(),
        api.getUsers(),
      ]);
      let bArr = arr(borrowsRes);
      if (statusFilter) bArr = bArr.filter(b => b.status === statusFilter);
      setBorrows(bArr);
      const bm = {}; arr(booksRes).forEach(b => bm[b.id] = b);
      const um = {}; arr(usersRes).forEach(u => um[u.id] = u);
      setBooksMap(bm);
      setUsersMap(um);
    } catch (e) {
      toast('Failed to load: ' + e.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [statusFilter]);

  async function confirmReturn() {
    setReturning(true);
    try {
      await api.updateBorrow(returnModal.id, { status: 'returned', return_date: returnDate });
      toast('Book marked as returned!', 'success');
      setReturnModal(null);
      load();
    } catch (e) {
      toast('Failed: ' + e.message, 'error');
    } finally {
      setReturning(false);
    }
  }

  const borrowed = borrows.filter(b => b.status === 'borrowed').length;
  const returned = borrows.filter(b => b.status === 'returned').length;

  return (
    <>
      <Topbar title="Borrow Manager" actions={
        <span className="badge badge-orange" style={{ padding: '6px 14px', fontSize: '.85rem' }}>
          {borrowed} Active
        </span>
      } />
      <div className="page">
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
          <StatCard icon="📖" value={borrowed} label="Active Borrows" color="orange" />
          <StatCard icon="✅" value={returned} label="Returned" color="green" />
          <StatCard icon="📊" value={borrows.length} label="Total Records" color="blue" />
        </div>

        <div className="search-bar">
          <select className="form-control filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="borrowed">Borrowed</option>
            <option value="returned">Returned</option>
          </select>
          <button className="btn btn-secondary btn-sm" onClick={load}>🔄 Refresh</button>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">📋 Borrow Records</span></div>
          {loading ? <Spinner /> : borrows.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">📭</div>
              <h3>No borrow records</h3>
              <p>Records appear here when users borrow books.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>#</th><th>Book</th><th>User</th><th>Borrow Date</th><th>Return Date</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {borrows.map(b => {
                    const book = booksMap[b.book_id];
                    const user = usersMap[b.user_id];
                    return (
                      <tr key={b.id}>
                        <td style={{ color: 'var(--text-muted)', fontSize: '.78rem' }}>{b.id}</td>
                        <td>
                          {book
                            ? <><Link to={`/books/${book.id}`} style={{ fontWeight: 600 }}>{book.title}</Link>
                                <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>{book.author}</div></>
                            : <span style={{ color: 'var(--text-muted)' }}>Book #{b.book_id}</span>}
                        </td>
                        <td>
                          {user
                            ? <><div style={{ fontWeight: 500 }}>{user.name || user.email}</div>
                                <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>{user.email}</div></>
                            : `User #${b.user_id}`}
                        </td>
                        <td>{formatDate(b.borrow_date)}</td>
                        <td>{b.return_date ? formatDate(b.return_date) : <span className="text-muted">—</span>}</td>
                        <td>
                          {b.status === 'borrowed'
                            ? <span className="badge badge-orange">Borrowed</span>
                            : <span className="badge badge-green">Returned</span>}
                        </td>
                        <td>
                          {b.status === 'borrowed' && (
                            <button className="btn btn-success btn-xs"
                              onClick={() => { setReturnModal({ id: b.id, title: book?.title || `Book #${b.book_id}` }); setReturnDate(new Date().toISOString().split('T')[0]); }}>
                              ✅ Return
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {returnModal && (
        <Modal title="📦 Mark as Returned" onClose={() => setReturnModal(null)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setReturnModal(null)}>Cancel</button>
            <button className="btn btn-success" onClick={confirmReturn} disabled={returning}>
              {returning ? '⏳ Saving…' : '✅ Mark Returned'}
            </button>
          </>}>
          <p>Mark <strong>{returnModal.title}</strong> as returned?</p>
          <div className="form-group mt-4">
            <label className="form-label">Return Date</label>
            <input type="date" className="form-control" value={returnDate} onChange={e => setReturnDate(e.target.value)} />
          </div>
        </Modal>
      )}
    </>
  );
}
