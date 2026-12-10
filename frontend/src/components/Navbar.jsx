import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <span className="brand">Job Tracker</span>
      <nav>
        <NavLink to="/">Dashboard</NavLink>
        <NavLink to="/applications">Applications</NavLink>
      </nav>
      <div className="nav-user">
        <span>{user.name}</span>
        <button className="btn btn-light" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
