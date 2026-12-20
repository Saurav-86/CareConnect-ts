import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AdminShell } from "../../components/layout/AdminShell";
import { Button, Card, Field, StatusBadge } from "../../components/ui";
import {
  approveVerification,
  getVerification,
  rejectVerification,
  revokeVerification,
} from "../../lib/api/admin";
import { getDocumentFile } from "../../lib/api/vendor";
import { ApiError } from "../../lib/api/client";
import type { AdminVerificationDetail, DocType, VendorSectionMutation } from "../../types/api";

type Decision = "approve" | "reject" | "revoke";

const documentNames: Record<DocType, string> = {
  CITIZENSHIP: "Citizenship document",
  PAN: "PAN certificate",
  PHOTO: "Recent photo",
  QUALIFICATION: "Qualification certificate",
};

function errorMessage(error: unknown): string {
  return error instanceof ApiError || error instanceof Error
    ? error.message
    : "We couldn't complete this request. Please try again.";
}

function mutationFields(detail: AdminVerificationDetail, result: VendorSectionMutation): AdminVerificationDetail {
  return {
    ...detail,
    status: result.status,
    attempt: result.attemptCount,
    rejectionReason: result.rejectionReason,
    revokeReason: result.revokeReason,
    qualified: result.qualified,
  };
}

export default function VerificationDetailPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState<AdminVerificationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [panRevealed, setPanRevealed] = useState(false);
  const [qualified, setQualified] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [revokeReason, setRevokeReason] = useState("");
  const [pendingDecision, setPendingDecision] = useState<Decision | null>(null);
  const [documentUrls, setDocumentUrls] = useState<Record<string, string>>({});
  const [documentLoadingId, setDocumentLoadingId] = useState<string | null>(null);
  const [documentErrors, setDocumentErrors] = useState<Record<string, string>>({});
  const objectUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    if (!id) {
      setLoadError("A verification application ID is required.");
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);
    void getVerification(id, controller.signal)
      .then((application) => {
        setDetail(application);
        setQualified(application.qualified);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setLoadError(errorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  const openSecureDocument = async (documentId: string) => {
    if (documentLoadingId) return;
    setDocumentLoadingId(documentId);
    setDocumentErrors((current) => ({ ...current, [documentId]: "" }));
    try {
      const file = await getDocumentFile(documentId);
      const url = URL.createObjectURL(file);
      objectUrls.current.add(url);
      setDocumentUrls((current) => ({ ...current, [documentId]: url }));
    } catch (error) {
      setDocumentErrors((current) => ({ ...current, [documentId]: errorMessage(error) }));
    } finally {
      setDocumentLoadingId(null);
    }
  };

  const submitDecision = async (decision: Decision) => {
    if (!id || !detail || pendingDecision) return;
    setPendingDecision(decision);
    setActionError(null);
    setSuccessMessage(null);
    try {
      let updated: VendorSectionMutation;
      if (decision === "approve") {
        updated = await approveVerification(id, detail.section === "ELDERLY" ? qualified : undefined);
      } else if (decision === "reject") {
        updated = await rejectVerification(id, rejectReason.trim());
      } else {
        updated = await revokeVerification(id, revokeReason.trim());
      }
      setDetail((current) => current ? mutationFields(current, updated) : current);
      setSuccessMessage(
        decision === "approve"
          ? "Application approved."
          : decision === "reject"
            ? "Application rejected."
            : "Caregiver access revoked.",
      );
      if (decision === "reject") setRejectReason("");
      if (decision === "revoke") setRevokeReason("");
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setPendingDecision(null);
    }
  };

  const panDisplay = detail
    ? panRevealed
      ? detail.panNumber
      : `${"•".repeat(Math.max(detail.panNumber.length - 4, 0))}${detail.panNumber.slice(-4)}`
    : "";
  const canDecide = detail?.status === "PENDING";

  return (
    <AdminShell breadcrumb="Application detail">
      <div className="mb-4">
        <Link to="/admin/verification" className="text-sm font-semibold text-teal underline-offset-2 hover:underline">
          ← Verification queue
        </Link>
      </div>
      {loading && <p role="status" className="text-sm text-muted">Loading application…</p>}
      {loadError && (
        <Card>
          <p role="alert" className="text-sm text-coral-ink">{loadError}</p>
          <Link to="/admin/verification" className="mt-4 inline-flex min-h-11 items-center font-semibold text-teal">
            Return to verification queue
          </Link>
        </Card>
      )}
      {!loading && !loadError && detail && (
        <div className="space-y-5">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Caregiver application</p>
                <h1 className="mt-1 font-heading text-2xl font-semibold text-primary">{detail.vendorName}</h1>
                <p className="mt-1 text-sm text-muted">{detail.email}</p>
              </div>
              <StatusBadge status={detail.status} />
            </div>

            <dl className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold text-muted">Care section</dt>
                <dd className="mt-1 text-sm text-ink">{detail.section === "ELDERLY" ? "Elderly Care" : "Babysitting"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-muted">Date of birth</dt>
                <dd className="mt-1 text-sm text-ink">{detail.dateOfBirth}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-muted">Application attempt</dt>
                <dd className="mt-1 text-sm text-ink">{detail.attempt}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-muted">PAN number</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink">
                  <span>{panDisplay}</span>
                  <button
                    type="button"
                    className="min-h-9 rounded-md px-2 font-semibold text-teal hover:bg-page"
                    aria-label={panRevealed ? "Hide PAN number" : "Reveal PAN number"}
                    onClick={() => setPanRevealed((revealed) => !revealed)}
                  >
                    {panRevealed ? "Hide" : "Reveal"}
                  </button>
                </dd>
              </div>
              {detail.status === "REJECTED" && detail.rejectionReason && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-muted">Rejection reason</dt>
                  <dd className="mt-1 text-sm text-ink">{detail.rejectionReason}</dd>
                </div>
              )}
              {detail.status === "REVOKED" && detail.revokeReason && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-muted">Revocation reason</dt>
                  <dd className="mt-1 text-sm text-ink">{detail.revokeReason}</dd>
                </div>
              )}
              {detail.section === "ELDERLY" && detail.status === "APPROVED" && (
                <div>
                  <dt className="text-xs font-semibold text-muted">Qualification</dt>
                  <dd className="mt-1 text-sm text-ink">{detail.qualified ? "Qualified" : "Not marked qualified"}</dd>
                </div>
              )}
            </dl>
          </Card>

          <Card>
            <h2 className="font-heading text-xl font-semibold text-primary">Submitted documents</h2>
            {detail.documents.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No documents were attached to this application.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {detail.documents.map((document) => (
                  <li key={document.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="text-sm font-semibold text-ink">{documentNames[document.docType]}</p>
                      {document.section && <p className="mt-1 text-xs text-muted">Section-specific: {document.section === "ELDERLY" ? "Elderly Care" : "Babysitting"}</p>}
                    </div>
                    {documentUrls[document.id] ? (
                      <a
                        href={documentUrls[document.id]}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center font-semibold text-teal underline-offset-2 hover:underline"
                      >
                        Open document
                      </a>
                    ) : (
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={Boolean(documentLoadingId)}
                        loading={documentLoadingId === document.id}
                        onClick={() => { void openSecureDocument(document.id); }}
                      >
                        Load secure document
                      </Button>
                    )}
                    {documentErrors[document.id] && <p role="alert" className="w-full text-sm text-coral-ink">{documentErrors[document.id]}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {actionError && <p role="alert" className="rounded-lg border border-coral bg-[#fff1ed] p-3 text-sm text-coral-ink">{actionError}</p>}
          {successMessage && <p role="status" className="rounded-lg border border-[#b8d7cf] bg-[#e2f0ed] p-3 text-sm font-medium text-primary">{successMessage}</p>}
          {canDecide && (
            <Card>
              <h2 className="font-heading text-xl font-semibold text-primary">Review decision</h2>
              {detail.section === "ELDERLY" && (
                <label className="mt-4 flex min-h-11 items-center gap-2 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    className="size-4 accent-[#2e7d7d]"
                    checked={qualified}
                    disabled={Boolean(pendingDecision)}
                    onChange={(event) => setQualified(event.currentTarget.checked)}
                  />
                  Mark as Qualified
                </label>
              )}
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="rounded-lg border border-border p-4">
                  <h3 className="font-semibold text-primary">Approve</h3>
                  <p className="mt-1 text-xs leading-5 text-muted">Approve this caregiver’s application for this section.</p>
                  <Button
                    type="button"
                    className="mt-3"
                    loading={pendingDecision === "approve"}
                    disabled={Boolean(pendingDecision)}
                    onClick={() => { void submitDecision("approve"); }}
                  >
                    Approve
                  </Button>
                </div>
                <div className="rounded-lg border border-border p-4">
                  <h3 className="font-semibold text-primary">Reject</h3>
                  <Field
                    id="verification-reject-reason"
                    label="Reason for rejection"
                    as="textarea"
                    maxLength={500}
                    value={rejectReason}
                    onChange={(event) => setRejectReason(event.currentTarget.value)}
                    className="mt-2"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    className="mt-3"
                    loading={pendingDecision === "reject"}
                    disabled={Boolean(pendingDecision) || !rejectReason.trim()}
                    onClick={() => { void submitDecision("reject"); }}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            </Card>
          )}
          {detail.status === "APPROVED" && (
            <Card>
              <h2 className="font-heading text-xl font-semibold text-primary">Revoke approval</h2>
              <p className="mt-1 text-sm leading-6 text-muted">Revoking removes the caregiver’s access to this care section.</p>
              <Field
                id="verification-revoke-reason"
                label="Reason for revocation"
                as="textarea"
                maxLength={500}
                value={revokeReason}
                onChange={(event) => setRevokeReason(event.currentTarget.value)}
                className="mt-3"
              />
              <Button
                type="button"
                variant="secondary"
                className="mt-3"
                loading={pendingDecision === "revoke"}
                disabled={Boolean(pendingDecision) || !revokeReason.trim()}
                onClick={() => { void submitDecision("revoke"); }}
              >
                Revoke
              </Button>
            </Card>
          )}
        </div>
      )}
    </AdminShell>
  );
}
