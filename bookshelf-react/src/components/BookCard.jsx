import { Link } from 'react-router-dom';
import { genreClass, stockBadgeClass } from '../api/api';

export default function BookCard({ book }) {
  const [stockCls, stockTxt] = stockBadgeClass(book.stock);

  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div className="book-cover">
        {book.cover_url && (
          <img src={book.cover_url} alt={book.title}
            onError={e => { e.target.style.display = 'none'; }} />
        )}
        {!book.cover_url && '📗'}
      </div>
      <div className="book-info">
        <div className="book-title">{book.title}</div>
        <div className="book-author">by {book.author}</div>
        {book.genre && (
          <div className="mt-2">
            <span className={`badge ${genreClass(book.genre)}`}>{book.genre}</span>
          </div>
        )}
        <div className="book-meta">
          <span className="book-price">{book.price ? `₹${book.price}` : '—'}</span>
          <span className={`badge ${stockCls}`}>{stockTxt}</span>
        </div>
      </div>
    </Link>
  );
}
