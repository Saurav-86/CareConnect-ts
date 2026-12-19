import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../lib/auth-context";
import type { Role } from "../../types/api";

const roleHome: Record<Role, string> = {
  CUSTOMER: "/home",
  VENDOR: "/caregiver/verification/identity",
  ADMIN: "/admin/verification",
};

function LoadingSession() {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center bg-page text-sm font-medium text-muted">
      Loading your account…
    </div>
  );
}

export function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingSession />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

export function RequireRole({ role }: { role: Role }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSession />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={roleHome[user.role]} replace />;
  return <Outlet />;
}
