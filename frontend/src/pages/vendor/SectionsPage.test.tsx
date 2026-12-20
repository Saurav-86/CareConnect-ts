import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import SectionsPage from "./SectionsPage";
import * as vendorApi from "../../lib/api/vendor";

vi.mock("../../lib/api/vendor", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/vendor")>();
  return {
    ...actual,
    listSections: vi.fn(),
    applySection: vi.fn(),
  };
});

function renderSectionsPage() {
  return render(
    <MemoryRouter initialEntries={["/caregiver/verification/sections"]}>
      <Routes>
        <Route path="/caregiver/verification/sections" element={<SectionsPage />} />
        <Route path="/caregiver/verification/status" element={<p>Status step</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(vendorApi.listSections).mockResolvedValue([]);
  vi.mocked(vendorApi.applySection).mockImplementation(async (section) => ({
    id: `${section}-application`,
    vendorId: "vendor-1",
    section,
    status: "PENDING",
    qualified: false,
    attemptCount: 1,
    rejectionReason: null,
    reviewedBy: null,
    reviewedAt: null,
    submittedAt: "2026-12-20T00:00:00.000Z",
    revokeReason: null,
    revokedBy: null,
    revokedAt: null,
  }));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("SectionsPage", () => {
  it("requires a selection and applies each selected section", async () => {
    const user = userEvent.setup();
    renderSectionsPage();

    const elderly = await screen.findByRole("checkbox", { name: /Elderly Care/ });
    await waitFor(() => expect(elderly).not.toBeDisabled());
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Select at least one care section");

    await user.click(elderly);
    await user.click(screen.getByRole("checkbox", { name: /Babysitting/ }));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByText("Status step")).toBeInTheDocument();
    expect(vendorApi.applySection).toHaveBeenNthCalledWith(1, "ELDERLY");
    expect(vendorApi.applySection).toHaveBeenNthCalledWith(2, "BABYSITTING");
  });
});
