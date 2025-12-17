import { Link } from 'react-router-dom';
import { FaBook, FaUser } from 'react-icons/fa';

function Navbar({ isAuthenticated, user, logout }) {
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FaBook size={24} color="#4a90e2" />
          <h1 style={{ margin: 0 }}>BookSwap</h1>
        </Link>
      </div>
      
      <div className="nav-links">
        <Link to="/">Accueil</Link>
        
        {isAuthenticated ? (
          <>
            <Link to="/profile">
              <FaUser /> {user?.username}
            </Link>
            <button onClick={logout} className="logout-btn">
              Déconnexion
            </button>
          </>
        ) : (
          <Link to="/login">Connexion</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;