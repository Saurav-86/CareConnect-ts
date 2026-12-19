import type { AuthResponse, GoogleAuthResult, Role, User } from "../../types/api";
import { apiRequest } from "./client";

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  role: Extract<Role, "CUSTOMER" | "VENDOR">;
  phone?: string;
  address?: string;
};

export type LoginInput = { email: string; password: string };

export const register = (input: RegisterInput) =>
  apiRequest<User>("/auth/register", { method: "POST", body: JSON.stringify(input) });

export const login = (input: LoginInput) =>
  apiRequest<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(input) });

export const googleLogin = (idToken: string, role?: Extract<Role, "CUSTOMER" | "VENDOR">) =>
  apiRequest<GoogleAuthResult>("/auth/google", {
    method: "POST",
    body: JSON.stringify({ idToken, ...(role ? { role } : {}) }),
  });

export const logout = () => apiRequest<void>("/auth/logout", { method: "POST" });
export const getMe = (signal?: AbortSignal) => apiRequest<User>("/auth/me", { signal });
