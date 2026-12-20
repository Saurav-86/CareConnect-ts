import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import IdentityPage from "./IdentityPage";
import * as vendorApi from "../../lib/api/vendor";
import { ApiError } from "../../lib/api/client";
import { latestEligibleDate } from "../../utils/caregiverValidation";

vi.mock("../../lib/api/vendor", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/vendor")>();
  return { ...actual, createProfile: vi.fn() };
});

function renderIdentityPage() {
  return render(
    <MemoryRouter initialEntries={["/caregiver/verification/identity"]}>
      <Routes>
        <Route path="/caregiver/verification/identity" element={<IdentityPage />} />
        <Route path="/caregiver/verification/documents" element={<p>Documents step</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("IdentityPage", () => {
  it("blocks underage applicants and invalid PANs before calling the API", async () => {
    const user = userEvent.setup();
    renderIdentityPage();

    await user.type(screen.getByLabelText("Date of birth"), "2010-01-01");
    await user.type(screen.getByLabelText("PAN number"), "1234abc");
    await user.click(screen.getByRole("button", { name: "Save and continue" }));

    expect(screen.getByLabelText("Date of birth")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("PAN number")).toHaveAttribute("aria-invalid", "true");
    expect(vendorApi.createProfile).not.toHaveBeenCalled();
  });

  it("submits valid identity details and continues", async () => {
    vi.mocked(vendorApi.createProfile).mockResolvedValue({
      id: "profile-1",
      panNumber: "012345678",
      dateOfBirth: "2000-01-01",
      suspended: false,
      ratingAvg: null,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    const user = userEvent.setup();
    renderIdentityPage();

    await user.type(screen.getByLabelText("Date of birth"), "2000-01-01");
    await user.type(screen.getByLabelText("PAN number"), "012345678");
    await user.click(screen.getByRole("button", { name: "Save and continue" }));

    expect(await screen.findByText("Documents step")).toBeInTheDocument();
    expect(vendorApi.createProfile).toHaveBeenCalledWith({
      panNumber: "012345678",
      dateOfBirth: "2000-01-01",
    });
  });

  it("explains when a PAN is already registered", async () => {
    vi.mocked(vendorApi.createProfile).mockRejectedValue(new ApiError(409, "CONFLICT", "PAN is already used"));
    const user = userEvent.setup();
    renderIdentityPage();

    await user.type(screen.getByLabelText("Date of birth"), latestEligibleDate(new Date(2026, 11, 20)));
    await user.type(screen.getByLabelText("PAN number"), "012345678");
    await user.click(screen.getByRole("button", { name: "Save and continue" }));

    expect(await screen.findByText(/already registered to another account/i)).toBeInTheDocument();
  });
});
