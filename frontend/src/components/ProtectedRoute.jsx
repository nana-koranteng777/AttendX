import { Navigate, Outlet, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ role }) {
  const location = useLocation();
  const token = localStorage.getItem('attendx-token');
  const user = JSON.parse(localStorage.getItem('attendx-user') || 'null');
  if (!token || !user) return <Navigate to={`/${role}/login`} replace state={{ from: location }} />;
  if (user.role !== role) return <Navigate to={`/${user.role}/home`} replace />;
  return <Outlet />;
}
