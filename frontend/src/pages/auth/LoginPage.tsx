import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { GoogleRoleStep } from "../../components/auth/GoogleRoleStep";
import { GoogleSignInButton } from "../../components/auth/GoogleSignInButton";
import { Button, Field } from "../../components/ui";
import { SplitAuthLayout } from "../../components/layout";
import { useAuth } from "../../lib/auth-context";
import { getRoleHome } from "../../lib/routePaths";
import type { Role } from "../../types/api";

type AccountRole = Extract<Role, "CUSTOMER" | "VENDOR">;

function messageFromLocation(state: unknown): string | null {
  if (typeof state !== "object" || state === null || !("message" in state)) return null;
  return typeof state.message === "string" ? state.message : null;
}

export default function LoginPage() {
  const { login, googleLogin, pendingGoogleIdToken, setPendingGoogleIdToken } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AccountRole>("CUSTOMER");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(() => messageFromLocation(location.state));

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const user = await login(email.trim(), password);
      navigate(getRoleHome(user.role), { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "We couldn't log you in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const startGoogleSignIn = async (idToken: string) => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await googleLogin(idToken);
      if ("roleRequired" in result) return;
      navigate(getRoleHome(result.user.role), { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  const finishGoogleSignUp = async () => {
    if (!pendingGoogleIdToken) {
      setError("Your Google sign-in expired. Please continue with Google again.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await googleLogin(pendingGoogleIdToken, role);
      if ("roleRequired" in result) {
        setError("Choose Customer or Caregiver to finish creating your account.");
        return;
      }
      navigate(getRoleHome(result.user.role), { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  const cancelGoogleSignUp = () => {
    setPendingGoogleIdToken(null);
    setError(null);
  };

  return (
    <SplitAuthLayout
      title="Welcome back"
      description="Sign in to continue to CareConnect."
      topPrompt={<span>New to CareConnect? <Link to="/register" className="font-semibold text-teal">Create an account</Link></span>}
    >
      {pendingGoogleIdToken ? (
        <GoogleRoleStep
          role={role}
          onRoleChange={setRole}
          onSubmit={() => { void finishGoogleSignUp().catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : "Google sign-up failed. Please try again.")); }}
          onCancel={cancelGoogleSignUp}
          loading={submitting}
          error={error}
        />
      ) : (
        <>
          <div className="mb-5">
            <h2 className="font-heading text-2xl font-semibold text-primary">Log in</h2>
            <p className="mt-1 text-sm text-muted">Enter your email and password.</p>
          </div>
          {error && <p role="alert" className="mb-4 rounded-lg bg-[#fff1ed] p-3 text-sm font-medium text-coral-ink">{error}</p>}
          <form className="space-y-4" onSubmit={submitLogin}>
            <Field
              id="login-email"
              label="Email address"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
            />
            <Field
              id="login-password"
              label="Password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.currentTarget.value)}
            />
            <Button type="submit" loading={submitting} className="w-full">Log in</Button>
          </form>
          <div className="my-4 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-border" />
            <span>or</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <GoogleSignInButton
            disabled={submitting}
            onCredential={(idToken) => startGoogleSignIn(idToken)}
            onError={setError}
          />
        </>
      )}
    </SplitAuthLayout>
  );
}
