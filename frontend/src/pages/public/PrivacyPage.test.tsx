import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage from "./PrivacyPage";

describe("PrivacyPage", () => {
  it("explains the four policy sections and limits identity data access", () => {
    render(<PrivacyPage />);

    expect(screen.getByRole("heading", { name: "Privacy Policy" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Information we collect" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "How we use information" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Who can access it" })).toBeInTheDocument();
    expect(screen.getByText(/visible only to you and verification admins/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Your privacy choices" })).toBeInTheDocument();
  });
});
