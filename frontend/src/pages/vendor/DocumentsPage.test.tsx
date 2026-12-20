import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import DocumentsPage from "./DocumentsPage";
import * as vendorApi from "../../lib/api/vendor";

vi.mock("../../lib/api/vendor", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/vendor")>();
  return {
    ...actual,
    listDocuments: vi.fn(),
    uploadDocument: vi.fn(),
  };
});

function renderDocumentsPage() {
  return render(
    <MemoryRouter initialEntries={["/caregiver/verification/documents"]}>
      <Routes>
        <Route path="/caregiver/verification/documents" element={<DocumentsPage />} />
        <Route path="/caregiver/verification/sections" element={<p>Sections step</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(vendorApi.listDocuments).mockResolvedValue([]);
  vi.mocked(vendorApi.uploadDocument).mockImplementation(async (docType, file) => ({
    id: `${docType}-id`,
    docType,
    section: docType === "QUALIFICATION" ? "ELDERLY" : null,
    fileSize: file.size,
    uploadedAt: "2026-12-20T00:00:00.000Z",
    fileUrl: `/private/${docType}`,
  }));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("DocumentsPage", () => {
  it("rejects an unsupported file inline without sending it to the API", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderDocumentsPage();
    await screen.findByText("Citizenship document *");

    await user.upload(
      screen.getAllByLabelText("Choose file")[0],
      new File(["not an image"], "scan.gif", { type: "image/gif" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("Choose a JPG, PNG, or PDF file.");
    expect(vendorApi.uploadDocument).not.toHaveBeenCalled();
  });

  it("uploads required documents and routes qualification evidence to Elderly", async () => {
    const user = userEvent.setup();
    renderDocumentsPage();
    await screen.findByText("Citizenship document *");
    const fileInputs = screen.getAllByLabelText("Choose file");
    const citizenship = new File(["citizenship"], "citizenship.jpg", { type: "image/jpeg" });
    const pan = new File(["pan"], "pan.png", { type: "image/png" });
    const photo = new File(["photo"], "photo.pdf", { type: "application/pdf" });
    const qualification = new File(["certificate"], "qualification.pdf", { type: "application/pdf" });

    await user.upload(fileInputs[0], citizenship);
    await user.upload(fileInputs[1], pan);
    await user.upload(fileInputs[2], photo);
    await user.upload(fileInputs[3], qualification);

    await waitFor(() => expect(vendorApi.uploadDocument).toHaveBeenCalledTimes(4));
    expect(vendorApi.uploadDocument).toHaveBeenNthCalledWith(1, "CITIZENSHIP", citizenship, undefined);
    expect(vendorApi.uploadDocument).toHaveBeenNthCalledWith(4, "QUALIFICATION", qualification, "ELDERLY");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("Sections step")).toBeInTheDocument();
  });
});
