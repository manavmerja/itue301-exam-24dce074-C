import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <strong className="brand">+ MediSlot</strong>
      {!token && <Link to="/">Login</Link>}
      {token && role === 'patient' && (
        <>
          <Link to="/book">Book</Link>
          <Link to="/my-appointments">My Appointments</Link>
        </>
      )}
      {token && role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
      {token && (
        <span className="nav-right">
          {user?.name} ({role}) <button onClick={handleLogout}>Logout</button>
        </span>
      )}
    </nav>
  );
}
