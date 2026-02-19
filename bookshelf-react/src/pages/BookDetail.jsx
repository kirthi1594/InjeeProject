import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, genreClass, stockBadgeClass, formatDate } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';

export default function BookDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [borrowOpen, setBorrowOpen] = useState(false);
  const [borrowDate, setBorrowDate] = useState(today());
  const [borrowing, setBorrowing] = useState(false);
  const [borrowErr, setBorrowErr] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function today() { return new Date().toISOString().split('T')[0]; }

  useEffect(() => {
    api.getBook(id)
      .then(b => { setBook(b); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [id]);

  async function handleBorrow() {
    setBorrowErr(''); setBorrowing(true);
    try {
      await api.createBorrow({ book_id: id, user_id: user.id, borrow_date: borrowDate, status: 'borrowed' });
      await api.updateBook(id, { ...book, stock: book.stock - 1 });
      toast('Book borrowed successfully!', 'success');
      setBorrowOpen(false);
      setBook(b => ({ ...b, stock: b.stock - 1 }));
    } catch (e) {
      setBorrowErr(e.message || 'Failed to borrow.');
    } finally {
      setBorrowing(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.deleteBook(id);
      toast('Book deleted.', 'success');
      navigate('/books');
    } catch (e) {
      toast('Delete failed: ' + e.message, 'error');
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return (
    <>
      <Topbar title="Book Detail" actions={<Link to="/books" className="btn btn-secondary btn-sm">← Back</Link>} />
      <div className="page"><Spinner /></div>
    </>
  );

  if (error || !book) return (
    <>
      <Topbar title="Book Detail" actions={<Link to="/books" className="btn btn-secondary btn-sm">← Back</Link>} />
      <div className="page"><div className="alert alert-error">{error || 'Book not found.'}</div></div>
    </>
  );

  const [stockCls, stockTxt] = stockBadgeClass(book.stock);

  return (
    <>
      <Topbar title={book.title} actions={
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/books" className="btn btn-secondary btn-sm">← Back</Link>
          {isAdmin && <>
            <Link to={`/books/${id}/edit`} className="btn btn-outline btn-sm">✏️ Edit</Link>
            <button className="btn btn-danger btn-sm" onClick={() => setDeleteOpen(true)}>🗑️ Delete</button>
          </>}
        </div>
      } />
      <div className="page">
        <div className="book-detail-grid">
          {/* Cover */}
          <div>
            <div className="book-detail-cover">
              {book.cover_url
                ? <img src={book.cover_url} alt={book.title} onError={e => e.target.style.display = 'none'} />
                : '📗'}
            </div>
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {book.stock > 0 && !isAdmin && (
                <button className="btn btn-primary btn-block btn-lg" onClick={() => { setBorrowOpen(true); setBorrowDate(today()); }}>
                  📖 Borrow This Book
                </button>
              )}
              {book.stock <= 0 && <div className="alert alert-error text-center">Out of Stock</div>}
              {isAdmin && <Link to={`/books/${id}/edit`} className="btn btn-outline btn-block">✏️ Edit Book</Link>}
            </div>
          </div>

          {/* Info */}
          <div>
            <h1 className="book-detail-title">{book.title}</h1>
            <p className="book-detail-author">by <strong>{book.author}</strong></p>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
              {book.genre && <span className={`badge ${genreClass(book.genre)}`}>{book.genre}</span>}
              <span className={`badge ${stockCls}`}>{stockTxt}</span>
            </div>

            <div className="details-grid">
              <div><div className="detail-label">ISBN</div><div className="detail-value">{book.isbn || '—'}</div></div>
              <div><div className="detail-label">Year</div><div className="detail-value">{book.year || '—'}</div></div>
              <div><div className="detail-label">Price</div><div className="detail-value" style={{ color: 'var(--primary)', fontWeight: 700 }}>{book.price ? `₹${book.price}` : '—'}</div></div>
              <div><div className="detail-label">Available Copies</div><div className="detail-value">{book.stock}</div></div>
              <div><div className="detail-label">Genre</div><div className="detail-value">{book.genre || '—'}</div></div>
              <div><div className="detail-label">Added On</div><div className="detail-value">{formatDate(book.created_at)}</div></div>
            </div>

            {book.description && (
              <div>
                <div className="detail-label mb-2">Description</div>
                <div className="book-desc">{book.description}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Borrow Modal */}
      {borrowOpen && (
        <Modal title="📖 Borrow Book" onClose={() => setBorrowOpen(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setBorrowOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleBorrow} disabled={borrowing}>
              {borrowing ? '⏳ Processing…' : '📖 Confirm Borrow'}
            </button>
          </>}>
          <div style={{ padding: '12px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', marginBottom: 16 }}>
            <strong>{book.title}</strong><br />
            <span style={{ fontSize: '.85rem', color: 'var(--text-muted)' }}>by {book.author}</span><br />
            <span style={{ fontSize: '.83rem', color: 'var(--success)' }}>{book.stock} copies available</span>
          </div>
          <div className="form-group">
            <label className="form-label">Borrow Date</label>
            <input type="date" className="form-control" value={borrowDate} onChange={e => setBorrowDate(e.target.value)} />
          </div>
          {borrowErr && <div className="alert alert-error">⚠️ {borrowErr}</div>}
        </Modal>
      )}

      {/* Delete Modal */}
      {deleteOpen && (
        <Modal title="⚠️ Delete Book" onClose={() => setDeleteOpen(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setDeleteOpen(false)}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? '⏳ Deleting…' : '🗑️ Delete'}
            </button>
          </>}>
          <p>Are you sure you want to delete <strong>{book.title}</strong>? This cannot be undone.</p>
        </Modal>
      )}
    </>
  );
}
