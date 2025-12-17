import { useState, useEffect } from 'react';
import axios from 'axios';
import AddBook from '../components/AddBook'; // 
import '../App.css';

function Profile({ user }) {
  const [userBooks, setUserBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddBookForm, setShowAddBookForm] = useState(false);

  useEffect(() => {
    fetchUserBooks();
  }, []);

  const fetchUserBooks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/my-books', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserBooks(response.data);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm('Supprimer ce livre ?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/books/${bookId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setUserBooks(userBooks.filter(book => book._id !== bookId));
      alert('Livre supprimé avec succès');
    } catch (error) {
      alert('Erreur lors de la suppression');
    }
  };

  const handleBookAdded = (newBook) => {
    setUserBooks([newBook, ...userBooks]);
    setShowAddBookForm(false);
  };

  const handleCancelAddBook = () => {
    setShowAddBookForm(false);
  };

  return (
    <div className="profile">
      <div className="profile-header">
        <h1> Mon Profil</h1>
      </div>

      <div className="user-info">
        <h3>Informations personnelles</h3>
        <div className="info-item">
          <span className="info-label">Nom d'utilisateur : </span>
          {user?.username}
        </div>
        <div className="info-item">
          <span className="info-label">Email : </span>
          {user?.email}
        </div>
        <div className="info-item">
          <span className="info-label">Points : </span>
          {user?.points} points
        </div>
      </div>

      
      <div className="add-book-section">
        <h3>Ajouter un livre à échanger</h3>
        
        {!showAddBookForm ? (
          <button 
            onClick={() => setShowAddBookForm(true)}
            className=" btn-success"
            style={{ marginBottom: '20px' }}
          >
             Ajouter un nouveau livre
          </button>
        ) : (
          <AddBook 
            onBookAdded={handleBookAdded}
            onCancel={handleCancelAddBook}
          />
        )}
      </div>

      <div className="user-books">
        <h3>Mes livres ({userBooks.length})</h3>
        
        {loading ? (
          <p>Chargement...</p>
        ) : userBooks.length === 0 ? (
          <div className="message">
            <p>Vous n'avez pas encore ajouté de livres.</p>
          </div>
        ) : (
          <div className="books-grid">
            {userBooks.map(book => (
              <div key={book._id} className="book-card">
                <img 
                  src={book.imageUrl || book.coverUrl} 
                  alt={book.title}
                  className="book-cover"
                />
                <div className="book-info">
                  <h3 className="book-title">{book.title}</h3>
                  <p className="book-author">Par {book.author}</p>
                  <p>Status: {book.status}</p>
                  <p>Condition: {book.condition}</p>
                  
                  <div className="book-actions">
                    <button
                      className="request-btn"
                      onClick={() => handleDeleteBook(book._id)}
                      style={{ background: '#ff6b6b' }}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;