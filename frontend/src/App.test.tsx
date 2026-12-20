import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage } from "./test/memoryStorage";

beforeEach(() => {
  memoryStorage.clear();
  vi.stubGlobal("localStorage", memoryStorage);
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  window.history.replaceState({}, "", "/");
  memoryStorage.clear();
  vi.unstubAllGlobals();
});

describe("App", () => {
  it("renders the CareConnect scaffold", async () => {
    vi.stubEnv("VITE_API_URL", "http://localhost:4000/api/v1");
    const { default: App } = await import("./App");

    render(<App />);
    expect(screen.getByRole("heading", { name: /Elderly care & babysitting, booked with trust/i })).toBeInTheDocument();
    expect(screen.getByText("What gets checked")).toBeInTheDocument();
  });

  it("shows a clear configuration error when VITE_API_URL is missing in development", async () => {
    vi.stubEnv("VITE_API_URL", "");
    const { default: App } = await import("./App");

    render(<App />);

    expect(screen.getByRole("heading", { name: /configuration required/i })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/Set.*VITE_API_URL.*backend API URL/);
  });

  it("renders the login page for its public route", async () => {
    vi.stubEnv("VITE_API_URL", "http://localhost:4000/api/v1");
    window.history.replaceState({}, "", "/login");
    const { default: App } = await import("./App");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });

  it("protects the admin area and redirects signed-out visitors to login", async () => {
    vi.stubEnv("VITE_API_URL", "http://localhost:4000/api/v1");
    window.history.replaceState({}, "", "/admin/verification");
    const { default: App } = await import("./App");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });
});
