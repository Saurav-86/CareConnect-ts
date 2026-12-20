import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleRoleStep } from "../../components/auth/GoogleRoleStep";
import { GoogleSignInButton } from "../../components/auth/GoogleSignInButton";
import { RoleChoice } from "../../components/auth/RoleChoice";
import { Button, Field } from "../../components/ui";
import { SplitAuthLayout } from "../../components/layout";
import { useAuth } from "../../lib/auth-context";
import { getRoleHome } from "../../lib/routePaths";
import type { Role } from "../../types/api";

type AccountRole = Extract<Role, "CUSTOMER" | "VENDOR">;

export default function RegisterPage() {
  const { register, login, googleLogin, pendingGoogleIdToken, setPendingGoogleIdToken } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [role, setRole] = useState<AccountRole>("CUSTOMER");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitRegistration = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(address.trim() ? { address: address.trim() } : {}),
      });
      try {
        const signedInUser = await login(email.trim(), password);
        navigate(getRoleHome(signedInUser.role), { replace: true });
      } catch (loginError) {
        setError(
          `Your account was created, but automatic sign-in failed${loginError instanceof Error ? `: ${loginError.message}` : ". Please log in to continue."}`,
        );
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "We couldn't create your account. Please try again.");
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
      title="Create your account"
      description="Join CareConnect as a customer or caregiver."
      topPrompt={<span>Already have an account? <Link to="/login" className="font-semibold text-teal">Log in</Link></span>}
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
            <h2 className="font-heading text-2xl font-semibold text-primary">Register</h2>
            <p className="mt-1 text-sm text-muted">Create your CareConnect account.</p>
          </div>
          {error && <p role="alert" className="mb-4 rounded-lg bg-[#fff1ed] p-3 text-sm font-medium text-coral-ink">{error}</p>}
          <form className="space-y-3" onSubmit={submitRegistration}>
            <Field
              id="register-name"
              label="Full name"
              autoComplete="name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.currentTarget.value)}
            />
            <Field
              id="register-email"
              label="Email address"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
            />
            <Field
              id="register-password"
              label="Password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
              value={password}
              onChange={(event) => setPassword(event.currentTarget.value)}
            />
            <Field
              id="register-phone"
              label="Phone number (optional)"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.currentTarget.value)}
            />
            <Field
              id="register-address"
              label="Address (optional)"
              autoComplete="street-address"
              value={address}
              onChange={(event) => setAddress(event.currentTarget.value)}
            />
            <RoleChoice value={role} onChange={setRole} />
            <Button type="submit" loading={submitting} className="w-full">Create account</Button>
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
