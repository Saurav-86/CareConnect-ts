import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { SectionProvider } from "./SectionContext";
import { useSection } from "./section-context";

function SectionProbe() {
  const { section, setSection } = useSection();
  const location = useLocation();

  return (
    <>
      <p>{section}</p>
      <p>{location.pathname}</p>
      <button type="button" onClick={() => setSection("ELDERLY")}>Choose Elderly</button>
    </>
  );
}

describe("SectionContext", () => {
  it("reads the section from the URL and updates the URL when changed", () => {
    render(
      <MemoryRouter initialEntries={["/babysitting"]}>
        <SectionProvider>
          <SectionProbe />
        </SectionProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText("BABYSITTING")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Choose Elderly" }));
    expect(screen.getByText("ELDERLY")).toBeInTheDocument();
    expect(screen.getByText("/elderly")).toBeInTheDocument();
  });
});
