import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage from "./PrivacyPage";

describe("PrivacyPage", () => {
  it("renders all policy sections and keeps the draft notice", () => {
    render(<PrivacyPage />);

    expect(screen.getByRole("heading", { name: "Privacy Policy" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
    expect(screen.getByText(/This draft describes the information used/)).toBeInTheDocument();
    expect(screen.getByText("Last updated: 20 December 2026")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "1. Who we are" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "2. Information we collect" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "3. How we use your information" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "4. Who can see your information" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "5. Sensitive information and documents" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "6. How long we keep your information" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "7. Security" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "8. Your rights" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "9. Children" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "10. Cookies and local storage" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "11. Changes to this policy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "12. Contact" })).toBeInTheDocument();
    expect(screen.getByText(/PAN is masked by default in the admin view/)).toBeInTheDocument();
    expect(screen.getByText("saurav.adhikari.a242icp.edu.np · Pokhara, Nepal")).toBeInTheDocument();
  });
});
