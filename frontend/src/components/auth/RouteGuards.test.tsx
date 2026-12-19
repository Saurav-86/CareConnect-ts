import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { RequireAuth, RequireRole } from "./RouteGuards";
import { AuthProvider } from "../../lib/auth";
import { getMe } from "../../lib/api/auth";
import { ApiError } from "../../lib/api/client";
import type { User } from "../../types/api";
import { memoryStorage } from "../../test/memoryStorage";

vi.mock("../../lib/api/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/auth")>();
  return { ...actual, getMe: vi.fn() };
});

const customer: User = {
  id: "user-1",
  name: "Test Customer",
  email: "customer@example.com",
  role: "CUSTOMER",
  status: "ACTIVE",
};

function seedToken() {
  localStorage.clear();
  localStorage.setItem("careconnect.token", "test-token");
}

function renderAuthRoutes(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <Routes>
          <Route element={<RequireRole role="ADMIN" />}>
            <Route path="/admin" element={<p>Admin area</p>} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route path="/home" element={<p>Customer home</p>} />
          </Route>
          <Route path="/login" element={<p>Login page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  memoryStorage.clear();
  vi.stubGlobal("localStorage", memoryStorage);
});

afterEach(() => {
  cleanup();
  memoryStorage.clear();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("RequireRole", () => {
  it("redirects to login when there is no token", async () => {
    renderAuthRoutes("/admin");

    expect(await screen.findByText("Login page")).toBeInTheDocument();
    expect(getMe).not.toHaveBeenCalled();
  });

  it("restores a valid token with the current user from /auth/me", async () => {
    seedToken();
    vi.mocked(getMe).mockResolvedValue(customer);

    renderAuthRoutes("/home");

    expect(await screen.findByText("Customer home")).toBeInTheDocument();
    expect(getMe).toHaveBeenCalledOnce();
  });

  it("clears the token and redirects when /auth/me fails", async () => {
    seedToken();
    vi.mocked(getMe).mockRejectedValue(new ApiError(401, "UNAUTHORIZED", "Invalid token"));

    renderAuthRoutes("/home");

    expect(await screen.findByText("Login page")).toBeInTheDocument();
    expect(localStorage.getItem("careconnect.token")).toBeNull();
  });

  it("redirects a customer away from an admin route to the customer home", async () => {
    seedToken();
    vi.mocked(getMe).mockResolvedValue(customer);

    renderAuthRoutes("/admin");

    expect(await screen.findByText("Customer home")).toBeInTheDocument();
    expect(screen.queryByText("Admin area")).not.toBeInTheDocument();
  });
});
