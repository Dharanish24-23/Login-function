import { Navigate, useLocation } from 'react-router-dom';
import { HOME, useAuth } from '../context/AuthContext';
import { Spinner } from './ui';

/** UI-level guard only. The real enforcement is on the Spring Boot API (every endpoint re-checks the DB role). */
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="grid min-h-screen place-items-center"><Spinner /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (!roles.includes(user.role)) return <Navigate to={HOME[user.role]} replace />;
  return children;
}
