import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import * as authApi from "./api/auth";
import { ApiError, clearToken, getToken, setToken } from "./api/client";
import { AuthContext, type AuthContextValue } from "./auth-context";
import type { AuthResponse, GoogleAuthResult, User } from "../types/api";

function isAuthResponse(result: GoogleAuthResult): result is AuthResponse {
  return "token" in result && "user" in result;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [sessionRestoreError, setSessionRestoreError] = useState<string | null>(null);
  const [pendingGoogleIdToken, setPendingGoogleIdToken] = useState<string | null>(null);
  const [restoreAttempt, setRestoreAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return () => { active = false; controller.abort(); };
    }

    setLoading(true);
    setSessionRestoreError(null);
    authApi.getMe(controller.signal)
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
          setMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof DOMException && error.name === "AbortError")) return;
        setUser(null);
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          clearToken();
          setSessionRestoreError(null);
          setMessage(error.message);
          navigate("/login", { replace: true, state: { message: error.message } });
          return;
        }

        const nextMessage = error instanceof ApiError
          ? error.message
          : "We couldn't verify your session. Check your connection and try again.";
        setSessionRestoreError(nextMessage);
        setMessage(nextMessage);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; controller.abort(); };
  }, [navigate, restoreAttempt]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      setMessage("Please log in again.");
      setSessionRestoreError(null);
      navigate("/login", { replace: true, state: { message: "Please log in again." } });
    };
    const onInactive = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      const reason = typeof detail === "string" ? detail : "Your account is not active.";
      setUser(null);
      setMessage(reason);
      setSessionRestoreError(null);
      navigate("/login", { replace: true, state: { message: reason } });
    };
    window.addEventListener("careconnect:unauthorized", onUnauthorized);
    window.addEventListener("careconnect:inactive", onInactive);
    return () => {
      window.removeEventListener("careconnect:unauthorized", onUnauthorized);
      window.removeEventListener("careconnect:inactive", onInactive);
    };
  }, [navigate]);

  const retrySessionRestore = useCallback(() => {
    setRestoreAttempt((attempt) => attempt + 1);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    message,
    sessionRestoreError,
    pendingGoogleIdToken,
    setPendingGoogleIdToken,
    retrySessionRestore,
    async login(email, password) {
      const result = await authApi.login({ email, password });
      setToken(result.token);
      setUser(result.user);
      setMessage(null);
      setSessionRestoreError(null);
      return result.user;
    },
    register: authApi.register,
    async googleLogin(idToken, role) {
      const result = await authApi.googleLogin(idToken, role);
      if (isAuthResponse(result)) {
        setToken(result.token);
        setUser(result.user);
        setPendingGoogleIdToken(null);
        setMessage(null);
        setSessionRestoreError(null);
      } else {
        setPendingGoogleIdToken(idToken);
      }
      return result;
    },
    async logout() {
      try {
        await authApi.logout();
      } finally {
        clearToken();
        setUser(null);
        setPendingGoogleIdToken(null);
        setSessionRestoreError(null);
      }
    },
  }), [user, loading, message, sessionRestoreError, pendingGoogleIdToken, retrySessionRestore]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
