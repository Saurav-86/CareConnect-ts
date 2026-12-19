import type { ApiErrorBody } from "../../types/api";

const TOKEN_KEY = "careconnect.token";
const getBaseUrl = () => import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

export class ApiError extends Error {
  readonly fieldErrors?: Record<string, string>;

  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.fieldErrors = fieldErrors;
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function isApiConfigured(): boolean {
  return Boolean(getBaseUrl());
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    throw new ApiError(0, "API_NOT_CONFIGURED", "VITE_API_URL is not configured.");
  }
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  if (response.status === 401) {
    clearToken();
    window.dispatchEvent(new CustomEvent("careconnect:unauthorized"));
  }
  if (response.status === 403) {
    const body = await readErrorBody(response);
    if (body?.error.code === "ACCOUNT_INACTIVE") {
      clearToken();
      window.dispatchEvent(new CustomEvent("careconnect:inactive", { detail: body.error.message }));
    }
    throw new ApiError(response.status, body?.error.code ?? "FORBIDDEN", body?.error.message ?? "You do not have permission to do that.");
  }
  if (!response.ok) {
    const body = await readErrorBody(response);
    throw new ApiError(
      response.status,
      body?.error.code ?? "REQUEST_FAILED",
      body?.error.message ?? `Request failed (${response.status}).`,
    );
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function apiBlob(path: string, signal?: AbortSignal): Promise<Blob> {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    throw new ApiError(0, "API_NOT_CONFIGURED", "VITE_API_URL is not configured.");
  }
  const headers = new Headers();
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${baseUrl}${path}`, { headers, signal });
  if (response.status === 401) {
    clearToken();
    window.dispatchEvent(new CustomEvent("careconnect:unauthorized"));
  }
  if (response.status === 403) {
    const body = await readErrorBody(response);
    if (body?.error.code === "ACCOUNT_INACTIVE") {
      clearToken();
      window.dispatchEvent(new CustomEvent("careconnect:inactive", { detail: body.error.message }));
    }
    throw new ApiError(response.status, body?.error.code ?? "FORBIDDEN", body?.error.message ?? "You do not have permission to view this file.");
  }
  if (!response.ok) {
    const body = await readErrorBody(response);
    throw new ApiError(response.status, body?.error.code ?? "REQUEST_FAILED", body?.error.message ?? `Request failed (${response.status}).`);
  }
  return response.blob();
}

async function readErrorBody(response: Response): Promise<ApiErrorBody | undefined> {
  try {
    const value: unknown = await response.json();
    if (
      typeof value === "object" &&
      value !== null &&
      "error" in value &&
      typeof value.error === "object" &&
      value.error !== null &&
      "code" in value.error &&
      "message" in value.error &&
      typeof value.error.code === "string" &&
      typeof value.error.message === "string"
    ) {
      return value as ApiErrorBody;
    }
  } catch {
    return undefined;
  }
  return undefined;
}
