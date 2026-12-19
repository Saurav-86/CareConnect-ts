import { createContext, useContext } from "react";
import type { RegisterInput } from "./api/auth";
import type { GoogleAuthResult, Role, User } from "../types/api";

export type AuthContextValue = {
  user: User | null;
  loading: boolean;
  message: string | null;
  pendingGoogleIdToken: string | null;
  setPendingGoogleIdToken: (idToken: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<User>;
  googleLogin: (idToken: string, role?: Extract<Role, "CUSTOMER" | "VENDOR">) => Promise<GoogleAuthResult>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider.");
  return value;
}
