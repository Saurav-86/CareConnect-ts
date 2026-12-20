import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import StatusPage from "./StatusPage";
import * as vendorApi from "../../lib/api/vendor";
import type { VendorSection, VendorSectionMutation } from "../../types/api";

vi.mock("../../lib/api/vendor", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/vendor")>();
  return {
    ...actual,
    listSections: vi.fn(),
    resubmitSection: vi.fn(),
  };
});

const applications: VendorSection[] = [
  {
    id: "elderly-application",
    section: "ELDERLY",
    status: "REJECTED",
    attemptCount: 3,
    rejectionReason: "PAN image was not clear.",
    revokeReason: null,
    qualified: false,
  },
  {
    id: "babysitting-application",
    section: "BABYSITTING",
    status: "REJECTED",
    attemptCount: 2,
    rejectionReason: "Please upload a clearer photo.",
    revokeReason: null,
    qualified: false,
  },
];

const resubmitted: VendorSectionMutation = {
  id: "babysitting-application",
  vendorId: "vendor-1",
  section: "BABYSITTING",
  status: "PENDING",
  qualified: false,
  attemptCount: 3,
  rejectionReason: null,
  reviewedBy: "admin-1",
  reviewedAt: "2026-12-20T00:00:00.000Z",
  submittedAt: "2026-12-20T00:00:00.000Z",
  revokeReason: null,
  revokedBy: null,
  revokedAt: null,
};

beforeEach(() => {
  vi.mocked(vendorApi.listSections).mockResolvedValue(applications);
  vi.mocked(vendorApi.resubmitSection).mockResolvedValue(resubmitted);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("StatusPage", () => {
  it("shows rejection reasons, hides resubmit at the limit, and resubmits eligible sections", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><StatusPage /></MemoryRouter>);

    expect(await screen.findByText("PAN image was not clear.")).toBeInTheDocument();
    expect(screen.getByText("You have reached the 3-attempt limit. Please contact CareConnect admin for help.")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Resubmit" })).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Resubmit" }));

    expect(vendorApi.resubmitSection).toHaveBeenCalledWith("BABYSITTING");
    expect(await screen.findByText("Pending")).toBeInTheDocument();
  });
});
