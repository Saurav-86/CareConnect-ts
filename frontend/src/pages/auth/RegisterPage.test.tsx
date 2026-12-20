import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import RegisterPage from "./RegisterPage";
import { AuthProvider } from "../../lib/auth";
import * as authApi from "../../lib/api/auth";
import type { User } from "../../types/api";
import { memoryStorage } from "../../test/memoryStorage";

vi.mock("../../lib/api/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/auth")>();
  return {
    ...actual,
    register: vi.fn(),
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

const caregiver: User = {
  id: "caregiver-1",
  name: "Test Caregiver",
  email: "caregiver@example.com",
  role: "VENDOR",
  status: "ACTIVE",
};

function renderRegisterPage() {
  return render(
    <MemoryRouter initialEntries={["/register"]}>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/caregiver/verification/identity" element={<p>Caregiver onboarding</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  memoryStorage.clear();
  vi.stubGlobal("localStorage", memoryStorage);
  vi.mocked(authApi.getMe).mockResolvedValue(caregiver);
});

afterEach(() => {
  cleanup();
  memoryStorage.clear();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("RegisterPage", () => {
  it("sends the Caregiver choice as VENDOR and signs in after registration", async () => {
    vi.mocked(authApi.register).mockResolvedValue(caregiver);
    vi.mocked(authApi.login).mockResolvedValue({ token: "jwt", user: caregiver });
    const user = userEvent.setup();
    renderRegisterPage();

    await user.type(screen.getByLabelText("Full name"), "Test Caregiver");
    await user.type(screen.getByLabelText("Email address"), "caregiver@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByLabelText("Caregiver"));
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Caregiver onboarding")).toBeInTheDocument();
    expect(authApi.register).toHaveBeenCalledWith({
      name: "Test Caregiver",
      email: "caregiver@example.com",
      password: "password123",
      role: "VENDOR",
    });
    expect(authApi.login).toHaveBeenCalledWith({ email: "caregiver@example.com", password: "password123" });
  });
});
