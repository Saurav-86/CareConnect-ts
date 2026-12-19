import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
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
});
