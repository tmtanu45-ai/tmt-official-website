import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks';
import { Loader2 } from 'lucide-react';

export function AdminProtectedRoute() {
  const { adminUser, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[rgb(var(--color-bg))]"><Loader2 className="w-12 h-12 animate-spin text-[rgb(var(--color-accent))]" /></div>;

  if (!adminUser) return <Navigate to="/admin/login" replace state={{ from: location }} />;

  return <Outlet />;
}