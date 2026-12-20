import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import LoginPage from "./LoginPage";
import { AuthProvider } from "../../lib/auth";
import * as authApi from "../../lib/api/auth";
import type { User } from "../../types/api";
import { memoryStorage } from "../../test/memoryStorage";

vi.mock("../../lib/api/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/auth")>();
  return {
    ...actual,
    login: vi.fn(),
    googleLogin: vi.fn(),
    getMe: vi.fn(),
  };
});

vi.mock("../../components/auth/GoogleSignInButton", () => ({
  GoogleSignInButton: ({ onCredential }: { onCredential: (idToken: string) => Promise<void> }) => (
    <button type="button" onClick={() => { void onCredential("google-id-token"); }}>
      Continue with Google
    </button>
  ),
}));

const customer: User = {
  id: "customer-1",
  name: "Test Customer",
  email: "customer@example.com",
  role: "CUSTOMER",
  status: "ACTIVE",
};

const caregiver: User = {
  ...customer,
  id: "caregiver-1",
  role: "VENDOR",
};

function renderLoginPage() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/home" element={<p>Customer dashboard</p>} />
          <Route path="/caregiver/verification/identity" element={<p>Caregiver onboarding</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  memoryStorage.clear();
  vi.stubGlobal("localStorage", memoryStorage);
  vi.mocked(authApi.getMe).mockResolvedValue(customer);
});

afterEach(() => {
  cleanup();
  memoryStorage.clear();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("LoginPage", () => {
  it("logs in with email and password and routes by role", async () => {
    vi.mocked(authApi.login).mockResolvedValue({ token: "jwt", user: customer });
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText("Email address"), "customer@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Customer dashboard")).toBeInTheDocument();
    expect(authApi.login).toHaveBeenCalledWith({ email: "customer@example.com", password: "password123" });
  });

  it("asks for a role only when Google reports a first-time sign-up", async () => {
    vi.mocked(authApi.googleLogin)
      .mockResolvedValueOnce({ roleRequired: true })
      .mockResolvedValueOnce({ token: "jwt", user: caregiver });
    const user = userEvent.setup();
    renderLoginPage();

    await user.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(await screen.findByRole("heading", { name: "Choose your account type" })).toBeInTheDocument();
    await user.click(screen.getByLabelText("Caregiver"));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByText("Caregiver onboarding")).toBeInTheDocument();
    expect(authApi.googleLogin).toHaveBeenNthCalledWith(1, "google-id-token", undefined);
    expect(authApi.googleLogin).toHaveBeenNthCalledWith(2, "google-id-token", "VENDOR");
  });

  it("shows API errors on the form", async () => {
    vi.mocked(authApi.login).mockRejectedValue(new Error("Invalid email or password"));
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText("Email address"), "customer@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
  });
});
