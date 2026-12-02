import { Navigate, Outlet } from 'react-router-dom';
import { useAuth, getRoleHomePath } from '../context/AuthContext';
import Spinner from './Spinner';

/**
 * Frontend-only route guard backed by the active Supabase Auth session.
 * Real access protection also requires Spring Boot JWT verification and backend authorization.
 */
export default function RequireRole({ allowedRole }) {
  const { session, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Spinner />
      </div>
    );
  }

  if (!session || !role) {
    return <Navigate to={`/login/${allowedRole}`} replace />;
  }

  if (role !== allowedRole) {
    return <Navigate to={getRoleHomePath(role)} replace />;
  }

  return <Outlet />;
}
