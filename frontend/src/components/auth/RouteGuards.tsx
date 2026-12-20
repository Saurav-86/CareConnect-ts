import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../lib/auth-context";
import { roleHome } from "../../lib/routePaths";
import type { Role } from "../../types/api";

function LoadingSession() {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center bg-page text-sm font-medium text-muted">
      Loading your account…
    </div>
  );
}

function SessionRestoreFailure({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <main role="alert" className="flex min-h-dvh items-center justify-center bg-page px-5 py-10 text-ink">
      <section className="w-full max-w-lg rounded-[10px] border border-border bg-white p-6 sm:p-8">
        <h1 className="font-heading text-2xl font-semibold text-primary">We couldn't verify your session</h1>
        <p className="mt-3 text-sm leading-6 text-muted">{message}</p>
        <button
          type="button"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-[#143e3e]"
          onClick={onRetry}
        >
          Try again
        </button>
      </section>
    </main>
  );
}

export function RequireAuth() {
  const { user, loading, sessionRestoreError, retrySessionRestore } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingSession />;
  if (sessionRestoreError) {
    return <SessionRestoreFailure message={sessionRestoreError} onRetry={retrySessionRestore} />;
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

export function RequireRole({ role }: { role: Role }) {
  const { user, loading, sessionRestoreError, retrySessionRestore } = useAuth();
  if (loading) return <LoadingSession />;
  if (sessionRestoreError) {
    return <SessionRestoreFailure message={sessionRestoreError} onRetry={retrySessionRestore} />;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={roleHome[user.role]} replace />;
  return <Outlet />;
}
