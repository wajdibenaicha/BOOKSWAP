import { FaUser, FaExchangeAlt } from 'react-icons/fa';

function BookCard({ book, onRequest, isOwnBook }) {
  return (
    <div className="book-card">
      <img 
        src={book.coverUrl} 
        alt={book.title}
        className="book-cover"
      />
      <div className="book-info">
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">Par {book.author}</p>
        <p className="book-owner">
          <FaUser /> {book.owner?.username || 'Anonyme'}
        </p>
        <p>Condition: {book.condition}</p>
        <p>Ville: {book.location?.city || 'Non spécifiée'}</p>
        
        <div className="book-actions">
          <button
            className="request-btn"
            onClick={() => onRequest(book._id)}
            disabled={isOwnBook || book.status !== 'available'}
          >
            <FaExchangeAlt /> Échanger
          </button>
        </div>
      </div>
    </div>
  );
}

export default BookCard;