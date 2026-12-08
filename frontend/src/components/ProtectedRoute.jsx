import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// No token -> back to login. If a role is required and doesn't match -> /my-appointments
export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to="/my-appointments" replace />;
  return children;
}
