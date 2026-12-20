import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import VerificationDetailPage from "./VerificationDetailPage";
import * as adminApi from "../../lib/api/admin";
import * as vendorApi from "../../lib/api/vendor";
import type { AdminVerificationDetail, VendorSectionMutation } from "../../types/api";

vi.mock("../../lib/api/admin", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/admin")>();
  return {
    ...actual,
    getVerification: vi.fn(),
    approveVerification: vi.fn(),
    rejectVerification: vi.fn(),
    revokeVerification: vi.fn(),
  };
});

vi.mock("../../lib/api/vendor", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/vendor")>();
  return { ...actual, getDocumentFile: vi.fn() };
});

function verification(overrides: Partial<AdminVerificationDetail> = {}): AdminVerificationDetail {
  return {
    id: "application-1",
    vendorName: "Asha Caregiver",
    email: "asha@example.com",
    panNumber: "123456789",
    dateOfBirth: "1990-04-15",
    section: "ELDERLY",
    status: "PENDING",
    attempt: 1,
    rejectionReason: null,
    revokeReason: null,
    qualified: false,
    documents: [
      { id: "document-1", docType: "CITIZENSHIP", section: null, fileUrl: "/uploads/private.pdf" },
    ],
    ...overrides,
  };
}

function mutation(overrides: Partial<VendorSectionMutation> = {}): VendorSectionMutation {
  return {
    id: "application-1",
    vendorId: "vendor-1",
    section: "ELDERLY",
    status: "APPROVED",
    qualified: false,
    attemptCount: 1,
    rejectionReason: null,
    reviewedBy: "admin-1",
    reviewedAt: "2026-12-20T00:00:00.000Z",
    submittedAt: "2026-12-19T00:00:00.000Z",
    revokeReason: null,
    revokedBy: null,
    revokedAt: null,
    ...overrides,
  };
}

function renderDetail() {
  return render(
    <MemoryRouter initialEntries={["/admin/verification/application-1"]}>
      <Routes>
        <Route path="/admin/verification/:id" element={<VerificationDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(adminApi.getVerification).mockResolvedValue(verification());
  vi.mocked(adminApi.approveVerification).mockResolvedValue(mutation());
  vi.mocked(adminApi.rejectVerification).mockResolvedValue(mutation({ status: "REJECTED", rejectionReason: "Unclear document." }));
  vi.mocked(adminApi.revokeVerification).mockResolvedValue(mutation({ status: "REVOKED", revokeReason: "Policy breach." }));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("VerificationDetailPage", () => {
  it("masks PAN by default and approves with the Elderly qualification choice", async () => {
    const user = userEvent.setup();
    renderDetail();
    expect(await screen.findByText("Asha Caregiver")).toBeInTheDocument();
    expect(screen.getByText("•••••6789")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Reveal PAN number"));
    expect(screen.getByText("123456789")).toBeInTheDocument();
    await user.click(screen.getByLabelText("Mark as Qualified"));
    await user.click(screen.getByRole("button", { name: "Approve" }));

    expect(adminApi.approveVerification).toHaveBeenCalledWith("application-1", true);
    expect(await screen.findByRole("status")).toHaveTextContent("Application approved.");
    expect(screen.getByText("Approved")).toBeInTheDocument();
  });

  it("does not show the qualification option for Babysitting", async () => {
    vi.mocked(adminApi.getVerification).mockResolvedValue(verification({ section: "BABYSITTING" }));
    const user = userEvent.setup();
    renderDetail();
    expect(await screen.findByText("Asha Caregiver")).toBeInTheDocument();
    expect(screen.queryByLabelText("Mark as Qualified")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Approve" }));
    expect(adminApi.approveVerification).toHaveBeenCalledWith("application-1", undefined);
  });

  it("requires a non-empty rejection reason and updates after rejecting", async () => {
    const user = userEvent.setup();
    renderDetail();
    expect(await screen.findByText("Asha Caregiver")).toBeInTheDocument();
    const reject = screen.getByRole("button", { name: "Reject" });
    expect(reject).toBeDisabled();

    await user.type(screen.getByLabelText("Reason for rejection"), "  Unclear document.  ");
    expect(reject).toBeEnabled();
    await user.click(reject);

    expect(adminApi.rejectVerification).toHaveBeenCalledWith("application-1", "Unclear document.");
    expect(await screen.findByRole("status")).toHaveTextContent("Application rejected.");
    expect(screen.getByText("Unclear document.")).toBeInTheDocument();
  });

  it("shows revoke only for approved applications and requires a reason", async () => {
    vi.mocked(adminApi.getVerification).mockResolvedValue(verification({ status: "APPROVED" }));
    const user = userEvent.setup();
    renderDetail();

    expect(await screen.findByRole("button", { name: "Revoke" })).toBeDisabled();
    await user.type(screen.getByLabelText("Reason for revocation"), "Policy breach.");
    await user.click(screen.getByRole("button", { name: "Revoke" }));

    expect(adminApi.revokeVerification).toHaveBeenCalledWith("application-1", "Policy breach.");
    expect(await screen.findByRole("status")).toHaveTextContent("Caregiver access revoked.");
    expect(screen.getByText("Revoked")).toBeInTheDocument();

    cleanup();
    vi.mocked(adminApi.getVerification).mockResolvedValue(verification({ status: "REJECTED" }));
    renderDetail();
    await screen.findByText("Asha Caregiver");
    expect(screen.queryByRole("button", { name: "Revoke" })).not.toBeInTheDocument();
  });

  it("loads documents through the authenticated helper and links only to the blob", async () => {
    vi.mocked(vendorApi.getDocumentFile).mockResolvedValue(new Blob(["private file"], { type: "application/pdf" }));
    const createObjectURL = vi.fn(() => "blob:secure-document");
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectURL });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
    const user = userEvent.setup();
    renderDetail();
    await screen.findByText("Asha Caregiver");

    await user.click(screen.getByRole("button", { name: "Load secure document" }));

    await waitFor(() => expect(vendorApi.getDocumentFile).toHaveBeenCalledWith("document-1"));
    const openLink = await screen.findByRole("link", { name: "Open document" });
    expect(openLink).toHaveAttribute("href", "blob:secure-document");
    expect(screen.queryByRole("link", { name: "/uploads/private.pdf" })).not.toBeInTheDocument();
  });
});
