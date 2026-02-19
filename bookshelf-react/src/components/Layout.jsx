import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';

export default function Layout() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-area">
        <Outlet />
      </div>
    </div>
  );
}

export function AdminGuard() {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}
