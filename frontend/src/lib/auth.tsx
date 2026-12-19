import {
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
  const [pendingGoogleIdToken, setPendingGoogleIdToken] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const token = getToken();
    if (!token) {
      setLoading(false);
      return () => { active = false; controller.abort(); };
    }

    authApi.getMe(controller.signal)
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof DOMException && error.name === "AbortError")) return;
        clearToken();
        setUser(null);
        const nextMessage = error instanceof ApiError ? error.message : "Your session could not be restored. Please log in again.";
        setMessage(nextMessage);
        navigate("/login", { replace: true, state: { message: "Please log in again." } });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; controller.abort(); };
  }, [navigate]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      setMessage("Please log in again.");
      navigate("/login", { replace: true, state: { message: "Please log in again." } });
    };
    const onInactive = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      const reason = typeof detail === "string" ? detail : "Your account is not active.";
      setUser(null);
      setMessage(reason);
      navigate("/login", { replace: true, state: { message: reason } });
    };
    window.addEventListener("careconnect:unauthorized", onUnauthorized);
    window.addEventListener("careconnect:inactive", onInactive);
    return () => {
      window.removeEventListener("careconnect:unauthorized", onUnauthorized);
      window.removeEventListener("careconnect:inactive", onInactive);
    };
  }, [navigate]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    message,
    pendingGoogleIdToken,
    setPendingGoogleIdToken,
    async login(email, password) {
      const result = await authApi.login({ email, password });
      setToken(result.token);
      setUser(result.user);
      setMessage(null);
    },
    register: authApi.register,
    async googleLogin(idToken, role) {
      const result = await authApi.googleLogin(idToken, role);
      if (isAuthResponse(result)) {
        setToken(result.token);
        setUser(result.user);
        setPendingGoogleIdToken(null);
        setMessage(null);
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
      }
    },
  }), [user, loading, message, pendingGoogleIdToken]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
