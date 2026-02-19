import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, GENRES } from '../api/api';
import { useToast } from '../context/ToastContext';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';

export default function BookForm() {
  const { id } = useParams();       // undefined = add, defined = edit
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState('');

  const [form, setForm] = useState({
    title: '', author: '', isbn: '', genre: '', year: '', price: '', stock: '', cover_url: '', description: '',
  });

  useEffect(() => {
    if (!isEdit) return;
    api.getBook(id)
      .then(b => {
        setForm({
          title: b.title || '',
          author: b.author || '',
          isbn: b.isbn || '',
          genre: b.genre || '',
          year: b.year || '',
          price: b.price || '',
          stock: b.stock ?? '',
          cover_url: b.cover_url || '',
          description: b.description || '',
        });
        setLoading(false);
      })
      .catch(e => { setAlert(e.message); setLoading(false); });
  }, [id]);

  function set(field) {
    return e => setForm(f => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setAlert(''); setSaving(true);

    const data = {
      title: form.title.trim(),
      author: form.author.trim(),
      isbn: form.isbn.trim(),
      ...(form.genre && { genre: form.genre }),
      ...(form.year && { year: parseInt(form.year) }),
      ...(form.price && { price: parseFloat(form.price) }),
      stock: parseInt(form.stock),
      ...(form.cover_url && { cover_url: form.cover_url.trim() }),
      ...(form.description && { description: form.description.trim() }),
    };

    try {
      if (isEdit) {
        await api.updateBook(id, data);
        toast('Book updated!', 'success');
        navigate(`/books/${id}`);
      } else {
        const created = await api.createBook(data);
        toast('Book added!', 'success');
        navigate(`/books/${created.id}`);
      }
    } catch (e) {
      setAlert(e.message || 'Failed to save book.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Topbar title={isEdit ? 'Edit Book' : 'Add New Book'} actions={
        <Link to={isEdit ? `/books/${id}` : '/books'} className="btn btn-secondary btn-sm">← Back</Link>
      } />
      <div className="page">
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <div className="card">
            <div className="card-header">
              <span className="card-title">{isEdit ? '✏️ Edit Book' : '📘 Add New Book'}</span>
            </div>
            <div className="card-body">
              {loading ? <Spinner /> : (
                <form onSubmit={handleSubmit}>
                  {alert && <div className="alert alert-error mb-4">⚠️ {alert}</div>}

                  <div className="form-grid-2">
                    <div className="form-group col-full">
                      <label className="form-label">Title <span className="req">*</span></label>
                      <input className="form-control" placeholder="e.g., The Alchemist"
                        value={form.title} onChange={set('title')} required />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Author <span className="req">*</span></label>
                      <input className="form-control" placeholder="e.g., Paulo Coelho"
                        value={form.author} onChange={set('author')} required />
                    </div>

                    <div className="form-group">
                      <label className="form-label">ISBN <span className="req">*</span></label>
                      <input className="form-control" placeholder="978-XXXXXXXXXX"
                        value={form.isbn} onChange={set('isbn')} required />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Genre</label>
                      <select className="form-control" value={form.genre} onChange={set('genre')}>
                        <option value="">Select genre…</option>
                        {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Publication Year</label>
                      <input type="number" className="form-control" placeholder="e.g., 2023"
                        min="1900" max="2099" value={form.year} onChange={set('year')} />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Price (₹)</label>
                      <input type="number" className="form-control" placeholder="e.g., 299"
                        min="0" step="0.01" value={form.price} onChange={set('price')} />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Stock (Copies) <span className="req">*</span></label>
                      <input type="number" className="form-control" placeholder="e.g., 5"
                        min="0" value={form.stock} onChange={set('stock')} required />
                    </div>

                    <div className="form-group col-full">
                      <label className="form-label">Cover Image URL</label>
                      <input type="url" className="form-control" placeholder="https://…"
                        value={form.cover_url} onChange={set('cover_url')} />
                      {form.cover_url && (
                        <div style={{ marginTop: 10 }}>
                          <img src={form.cover_url} alt="preview"
                            style={{ height: 110, borderRadius: 8, objectFit: 'cover' }}
                            onError={e => e.target.style.display = 'none'} />
                        </div>
                      )}
                    </div>

                    <div className="form-group col-full">
                      <label className="form-label">Description</label>
                      <textarea className="form-control" placeholder="Short book description…" rows="4"
                        value={form.description} onChange={set('description')} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                    <Link to={isEdit ? `/books/${id}` : '/books'} className="btn btn-secondary">Cancel</Link>
                    <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                      {saving ? '⏳ Saving…' : '💾 Save Book'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
