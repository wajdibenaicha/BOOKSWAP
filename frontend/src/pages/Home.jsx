import { useState, useEffect } from 'react';
import axios from 'axios';
import BookCard from '../components/BookCard';

function Home({ isAuthenticated }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userBooks, setUserBooks] = useState([]);

  useEffect(() => {
    fetchBooks();
    if (isAuthenticated) {
      fetchUserBooks();
    }
  }, [isAuthenticated]);

  const fetchBooks = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/books');
      setBooks(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des livres:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBooks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/my-books', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserBooks(response.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleBookRequest = async (bookId) => {
    if (!isAuthenticated) {
      alert('Veuillez vous connecter pour demander un échange');
      return;
    }

    if (!window.confirm('Voulez-vous vraiment demander cet échange ?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/books/${bookId}/request`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert('Demande d\'échange envoyée !');
      fetchBooks(); 
    } catch (error) {
      alert(error.response?.data?.error || 'Erreur lors de la demande');
    }
  };

  const isOwnBook = (book) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return book.owner?._id === user.id;
  };

  if (loading) {
    return <div className="container">Chargement...</div>;
  }

  return (
    <div className="home">
      <div className="home-header">
        <h1> Trouvez votre prochaine lecture</h1>
        <p>Échangez des livres gratuitement avec votre communauté</p>
      </div>

      <div className="books-grid">
        {books.map(book => (
          <BookCard
            key={book._id}
            book={book}
            onRequest={handleBookRequest}
            isOwnBook={isOwnBook(book)}
          />
        ))}
      </div>

      {books.length === 0 && (
        <div className="message">
          <p>Aucun livre disponible pour le moment. Soyez le premier à en ajouter un !</p>
        </div>
      )}
    </div>
  );
}

export default Home;