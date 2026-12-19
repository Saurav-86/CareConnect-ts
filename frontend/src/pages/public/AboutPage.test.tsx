import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AboutPage from "./AboutPage";

describe("AboutPage", () => {
  it("explains the three separate verification principles", () => {
    render(<AboutPage />);

    expect(screen.getByRole("heading", { name: "A clearer way to find care in Nepal." })).toBeInTheDocument();
    expect(screen.getByText("Identity comes first")).toBeInTheDocument();
    expect(screen.getByText("Decisions are section-specific")).toBeInTheDocument();
    expect(screen.getByText("Qualifications are distinct")).toBeInTheDocument();
  });
});
