import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Card, Eyebrow, StatusBadge } from "../../components/ui";
import { VerificationShell } from "../../components/layout";
import { listSections, resubmitSection } from "../../lib/api/vendor";
import { ApiError } from "../../lib/api/client";
import type { Section, VendorSection, VendorSectionMutation } from "../../types/api";

const MAX_ATTEMPTS = 3;

function sectionName(section: Section): string {
  return section === "ELDERLY" ? "Elderly Care" : "Babysitting";
}

function apiErrorMessage(error: unknown): string {
  return error instanceof ApiError || error instanceof Error
    ? error.message
    : "We couldn't complete the application request. Please try again.";
}

function sectionFromMutation(result: VendorSectionMutation): VendorSection {
  return {
    id: result.id,
    section: result.section,
    status: result.status,
    attemptCount: result.attemptCount,
    rejectionReason: result.rejectionReason,
    revokeReason: result.revokeReason,
    qualified: result.qualified,
  };
}

export default function StatusPage() {
  const [applications, setApplications] = useState<VendorSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rowErrors, setRowErrors] = useState<Partial<Record<Section, string>>>({});
  const [pendingSection, setPendingSection] = useState<Section | null>(null);

  const loadApplications = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setLoadError(null);
    try {
      setApplications(await listSections(signal));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setLoadError(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadApplications(controller.signal);
    return () => controller.abort();
  }, [loadApplications]);

  const resubmit = async (section: Section) => {
    if (pendingSection) return;
    setPendingSection(section);
    setRowErrors((current) => ({ ...current, [section]: undefined }));
    try {
      const updated = sectionFromMutation(await resubmitSection(section));
      setApplications((current) => current.map((application) =>
        application.section === section ? updated : application,
      ));
    } catch (error) {
      if (error instanceof ApiError && error.code === "RESUBMIT_LIMIT_REACHED") {
        setApplications((current) => current.map((application) =>
          application.section === section
            ? { ...application, attemptCount: MAX_ATTEMPTS }
            : application,
        ));
        setRowErrors((current) => ({
          ...current,
          [section]: "You have reached the 3-attempt limit. Please contact CareConnect admin for help.",
        }));
      } else {
        setRowErrors((current) => ({ ...current, [section]: apiErrorMessage(error) }));
      }
    } finally {
      setPendingSection(null);
    }
  };

  return (
    <VerificationShell
      currentStep={4}
      note="Each care section has its own status. If an application is rejected, review the reason before resubmitting."
    >
      <Card>
        <Eyebrow>Step 4 <span className="px-1">/</span> Application status</Eyebrow>
        <h1 className="mt-2 font-heading text-2xl font-semibold text-primary">Your caregiver applications</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Track the review decision for each care section you applied to.</p>

        {loading && <p role="status" className="mt-4 text-sm text-muted">Loading your application statuses…</p>}
        {loadError && (
          <div className="mt-4 rounded-lg bg-[#fff1ed] p-3 text-sm text-coral-ink">
            <p role="alert">{loadError}</p>
            <Button type="button" variant="secondary" className="mt-3" onClick={() => { void loadApplications(); }}>
              Try loading again
            </Button>
          </div>
        )}
        {!loading && !loadError && applications.length === 0 && (
          <p className="mt-5 rounded-lg border border-border bg-page p-4 text-sm text-muted">
            You haven’t applied to a care section yet. Complete your documents and choose a section to apply.
          </p>
        )}
        {!loading && !loadError && applications.length > 0 && (
          <div className="mt-5 space-y-3">
            {applications.map((application) => {
              const limitReached = application.attemptCount >= MAX_ATTEMPTS;
              const isPending = pendingSection === application.section;
              return (
                <article key={application.id} className="rounded-lg border border-border bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-semibold text-primary">{sectionName(application.section)}</h2>
                    <StatusBadge status={application.status} />
                  </div>
                  <p className="mt-2 text-xs text-muted">Application attempt {application.attemptCount} of {MAX_ATTEMPTS}</p>
                  {application.status === "REJECTED" && (
                    <div className="mt-3 rounded-lg bg-[#fff1ed] p-3">
                      <p className="text-xs font-semibold text-coral-ink">Reason for rejection</p>
                      <p className="mt-1 text-sm leading-6 text-ink">{application.rejectionReason || "No reason was provided. Contact CareConnect support for help."}</p>
                    </div>
                  )}
                  {application.status === "REVOKED" && application.revokeReason && (
                    <p className="mt-3 text-sm leading-6 text-muted">Access revoked: {application.revokeReason}</p>
                  )}
                  {limitReached && application.status === "REJECTED" && (
                    <p className="mt-3 text-sm font-medium text-muted">You have reached the 3-attempt limit. Please contact CareConnect admin for help.</p>
                  )}
                  {rowErrors[application.section] && (
                    <p role="alert" className="mt-3 text-sm text-coral-ink">{rowErrors[application.section]}</p>
                  )}
                  {application.status === "REJECTED" && !limitReached && (
                    <Button
                      type="button"
                      className="mt-4"
                      loading={isPending}
                      disabled={Boolean(pendingSection)}
                      onClick={() => { void resubmit(application.section); }}
                    >
                      Resubmit
                    </Button>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-5">
          <Link to="/caregiver/verification/sections" className="inline-flex min-h-11 items-center px-3 text-sm font-semibold text-teal">
            Back to care sections
          </Link>
        </div>
      </Card>
    </VerificationShell>
  );
}
