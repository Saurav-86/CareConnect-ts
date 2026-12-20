import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Card, Eyebrow, FileUploadRow } from "../../components/ui";
import { VerificationShell } from "../../components/layout";
import { listDocuments, uploadDocument } from "../../lib/api/vendor";
import { ApiError } from "../../lib/api/client";
import type { DocType, VendorDocument } from "../../types/api";
import type { UploadState } from "../../components/ui/FileUploadRow";
import { getDocumentFileError } from "../../utils/caregiverValidation";

type UploadEntry = {
  state: UploadState;
  fileName?: string;
  error?: string;
};

type UploadEntries = Record<DocType, UploadEntry>;

const initialEntries: UploadEntries = {
  CITIZENSHIP: { state: "empty" },
  PAN: { state: "empty" },
  PHOTO: { state: "empty" },
  QUALIFICATION: { state: "empty" },
};

const requiredDocuments: DocType[] = ["CITIZENSHIP", "PAN", "PHOTO"];
const uploadFields: Array<{ docType: DocType; label: string; helperText: string; required: boolean }> = [
  { docType: "CITIZENSHIP", label: "Citizenship document", helperText: "Required · JPG, PNG, or PDF · Up to 5 MB", required: true },
  { docType: "PAN", label: "PAN certificate", helperText: "Required · JPG, PNG, or PDF · Up to 5 MB", required: true },
  { docType: "PHOTO", label: "Recent photo", helperText: "Required · JPG, PNG, or PDF · Up to 5 MB", required: true },
  { docType: "QUALIFICATION", label: "Qualification certificate", helperText: "Optional · JPG, PNG, or PDF · Up to 5 MB", required: false },
];

function entriesFromDocuments(documents: VendorDocument[]): UploadEntries {
  const entries = { ...initialEntries };
  for (const document of documents) {
    if (document.docType === "QUALIFICATION" && document.section !== "ELDERLY") continue;
    entries[document.docType] = { state: "uploaded", fileName: "Uploaded previously" };
  }
  return entries;
}

function apiErrorMessage(error: unknown): string {
  return error instanceof ApiError || error instanceof Error
    ? error.message
    : "We couldn't complete the document request. Please try again.";
}

export default function DocumentsPage() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<UploadEntries>(initialEntries);
  const [loadingDocuments, setLoadingDocuments] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);

  const loadDocuments = useCallback(async (signal?: AbortSignal) => {
    setLoadingDocuments(true);
    setLoadingError(null);
    try {
      const documents = await listDocuments(signal);
      setEntries(entriesFromDocuments(documents));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setLoadingError(apiErrorMessage(error));
    } finally {
      setLoadingDocuments(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadDocuments(controller.signal);
    return () => controller.abort();
  }, [loadDocuments]);

  const uploadFile = async (docType: DocType, file: File) => {
    const validationError = getDocumentFileError(file);
    if (validationError) {
      setEntries((current) => ({
        ...current,
        [docType]: {
          ...current[docType],
          state: current[docType].state === "uploaded" ? "uploaded" : "error",
          error: validationError,
        },
      }));
      return;
    }

    const previous = entries[docType];
    setEntries((current) => ({
      ...current,
      [docType]: { state: "uploading", fileName: file.name },
    }));
    try {
      await uploadDocument(docType, file, docType === "QUALIFICATION" ? "ELDERLY" : undefined);
      setEntries((current) => ({
        ...current,
        [docType]: { state: "uploaded", fileName: file.name },
      }));
    } catch (error) {
      setEntries((current) => ({
        ...current,
        [docType]: {
          ...previous,
          state: previous.state === "uploaded" ? "uploaded" : "error",
          error: apiErrorMessage(error),
        },
      }));
    }
  };

  const requiredUploaded = requiredDocuments.every((docType) => entries[docType].state === "uploaded");
  const uploading = Object.values(entries).some((entry) => entry.state === "uploading");

  return (
    <VerificationShell
      currentStep={2}
      note="Citizenship, PAN, and a recent photo are required. You can add qualification evidence now or later."
    >
      <Card>
        <Eyebrow>Step 2 <span className="px-1">/</span> Documents</Eyebrow>
        <h1 className="mt-2 font-heading text-2xl font-semibold text-primary">Upload your documents</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Each file must be a JPG, PNG, or PDF no larger than 5 MB. Files are checked before upload.</p>

        {loadingDocuments && <p role="status" className="mt-4 text-sm text-muted">Loading your uploaded documents…</p>}
        {loadingError && (
          <div className="mt-4 rounded-lg bg-[#fff1ed] p-3 text-sm text-coral-ink">
            <p role="alert">{loadingError}</p>
            <Button type="button" variant="secondary" className="mt-3" onClick={() => { void loadDocuments(); }}>
              Try loading again
            </Button>
          </div>
        )}

        <div className="mt-5 space-y-3">
          {uploadFields.map((field) => (
            <div key={field.docType}>
              <FileUploadRow
                label={`${field.label}${field.required ? " *" : ""}`}
                helperText={field.helperText}
                state={entries[field.docType].state}
                fileName={entries[field.docType].fileName}
                error={entries[field.docType].error}
                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                disabled={loadingDocuments || uploading}
                onFileChange={(file) => { void uploadFile(field.docType, file); }}
              />
            </div>
          ))}
        </div>

        <p className="mt-3 text-xs text-muted">* Required before you can apply to a care section.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            type="button"
            loading={uploading}
            disabled={!requiredUploaded || loadingDocuments || Boolean(loadingError)}
            onClick={() => navigate("/caregiver/verification/sections")}
          >
            Continue
          </Button>
          <Link to="/caregiver/verification/identity" className="inline-flex min-h-11 items-center px-3 text-sm font-semibold text-teal">
            Back
          </Link>
        </div>
      </Card>
    </VerificationShell>
  );
}
