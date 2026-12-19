import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button, Field, StatusBadge } from "./index";

describe("shared UI", () => {
  it("renders a disabled loading button accessibly", () => {
    render(<Button loading>Save</Button>);
    expect(screen.getByRole("button", { name: "Loading…" })).toBeDisabled();
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
  });

  it("associates field errors with the input", () => {
    render(<Field id="email" label="Email address" type="email" error="Enter a valid email." />);
    expect(screen.getByLabelText("Email address")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email.");
  });

  it("uses a distinct muted badge for revoked applications", () => {
    render(<StatusBadge status="REVOKED" />);
    expect(screen.getByText("Revoked")).toHaveClass("bg-[#e6e9e9]");
  });
});
