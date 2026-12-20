import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import VerificationQueuePage from "./VerificationQueuePage";
import * as adminApi from "../../lib/api/admin";
import type { AdminVerification, AdminVerificationPage } from "../../types/api";

vi.mock("../../lib/api/admin", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/admin")>();
  return { ...actual, listVerifications: vi.fn() };
});

const applications: AdminVerification[] = [
  {
    id: "elderly-application-1234",
    vendorName: "Asha Caregiver",
    section: "ELDERLY",
    submittedAt: "2026-12-19T10:00:00.000Z",
    attempt: 1,
    status: "PENDING",
  },
  {
    id: "babysitting-application-5678",
    vendorName: "Mina Caregiver",
    section: "BABYSITTING",
    submittedAt: "2026-12-18T10:00:00.000Z",
    attempt: 2,
    status: "PENDING",
  },
];

function pageResult(data = applications, page = 1, totalPages = 1): AdminVerificationPage {
  return {
    data,
    meta: { page, limit: 100, total: data.length, totalPages },
  };
}

beforeEach(() => {
  vi.mocked(adminApi.listVerifications).mockResolvedValue(pageResult());
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("VerificationQueuePage", () => {
  it("defaults to pending and searches the fetched page by name or application ID", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><VerificationQueuePage /></MemoryRouter>);

    expect(await screen.findAllByText("Asha Caregiver")).not.toHaveLength(0);
    expect(adminApi.listVerifications).toHaveBeenCalledWith(
      { section: undefined, status: "PENDING", page: 1, limit: 100 },
      expect.any(AbortSignal),
    );

    await user.type(screen.getByLabelText("Search this page"), "babysitting-application");
    expect(screen.getAllByText("Mina Caregiver")).not.toHaveLength(0);
    expect(screen.queryByText("Asha Caregiver")).not.toBeInTheDocument();
    expect(adminApi.listVerifications).toHaveBeenCalledTimes(1);
  });

  it("applies section and status filters through the listing API", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><VerificationQueuePage /></MemoryRouter>);
    await screen.findAllByText("Asha Caregiver");

    await user.selectOptions(screen.getByLabelText("Care section"), "ELDERLY");
    await waitFor(() => {
      expect(adminApi.listVerifications).toHaveBeenLastCalledWith(
        { section: "ELDERLY", status: "PENDING", page: 1, limit: 100 },
        expect.any(AbortSignal),
      );
    });

    await user.selectOptions(screen.getByLabelText("Status"), "APPROVED");
    await waitFor(() => {
      expect(adminApi.listVerifications).toHaveBeenLastCalledWith(
        { section: "ELDERLY", status: "APPROVED", page: 1, limit: 100 },
        expect.any(AbortSignal),
      );
    });
  });

  it("paginates through the API response", async () => {
    vi.mocked(adminApi.listVerifications)
      .mockResolvedValueOnce(pageResult(applications, 1, 2))
      .mockResolvedValueOnce(pageResult([], 2, 2));
    const user = userEvent.setup();
    render(<MemoryRouter><VerificationQueuePage /></MemoryRouter>);

    expect(await screen.findAllByText("Asha Caregiver")).not.toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "Next" }));

    await waitFor(() => expect(adminApi.listVerifications).toHaveBeenLastCalledWith(
      { section: undefined, status: "PENDING", page: 2, limit: 100 },
      expect.any(AbortSignal),
    ));
    expect(await screen.findByText("No applications match your filters.")).toBeInTheDocument();
  });
});
