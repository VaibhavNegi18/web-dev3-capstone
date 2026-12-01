import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useCart } from '../context.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  return (
    <nav className="nav">
      <Link to="/" className="brand">ShopEase</Link>
      <div className="nav-links">
        <Link to="/">Shop</Link>
        {user && user.role === 'user' && <Link to="/cart">Cart ({count})</Link>}
        {user && user.role === 'user' && <Link to="/orders">My Orders</Link>}
        {user && user.role === 'admin' && <Link to="/admin">Admin</Link>}
        {user && <Link to="/profile">{user.name}</Link>}
        {user ? (
          <button className="btn-link" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
