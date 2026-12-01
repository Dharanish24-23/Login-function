import { Navigate, Route, Routes } from 'react-router-dom';
import { HOME, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import StaffRegister from './pages/StaffRegister';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './pages/AdminDashboard';
import StaffDashboard from './pages/StaffDashboard';
import UserDashboard from './pages/UserDashboard';

function Root() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? HOME[user.role] : '/login'} replace />;
}

// Signed-in people skip the public screens.
function Public({ children }) {
  const { user, loading } = useAuth();
  if (!loading && user) return <Navigate to={HOME[user.role]} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Root />} />
      <Route path="/login" element={<Public><Login /></Public>} />
      <Route path="/register" element={<Public><Register /></Public>} />
      <Route path="/register/staff" element={<Public><StaffRegister /></Public>} />
      <Route path="/forgot-password" element={<Public><ForgotPassword /></Public>} />
      <Route path="/reset-password" element={<Public><ResetPassword /></Public>} />
      <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/staff" element={<ProtectedRoute roles={['STAFF']}><StaffDashboard /></ProtectedRoute>} />
      <Route path="/app" element={<ProtectedRoute roles={['USER']}><UserDashboard /></ProtectedRoute>} />
      <Route path="*" element={<Root />} />
    </Routes>
  );
}
