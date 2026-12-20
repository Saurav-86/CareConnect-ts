import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Card, Eyebrow, StatusBadge } from "../../components/ui";
import { VerificationShell } from "../../components/layout";
import { applySection, listSections } from "../../lib/api/vendor";
import { ApiError } from "../../lib/api/client";
import type { Section, VendorSection, VendorSectionMutation } from "../../types/api";

const sectionOptions: Array<{ value: Section; label: string; description: string }> = [
  { value: "ELDERLY", label: "Elderly Care", description: "Support for older adults and their daily routines." },
  { value: "BABYSITTING", label: "Babysitting", description: "Care and supervision for children." },
];

function apiErrorMessage(error: unknown): string {
  return error instanceof ApiError || error instanceof Error
    ? error.message
    : "We couldn't complete the section request. Please try again.";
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

export default function SectionsPage() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<VendorSection[]>([]);
  const [selected, setSelected] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadApplications = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setLoadingError(null);
    try {
      const currentApplications = await listSections(signal);
      setApplications(currentApplications);
      setSelected(currentApplications.map((application) => application.section));
    } catch (requestError) {
      if (requestError instanceof DOMException && requestError.name === "AbortError") return;
      setLoadingError(apiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadApplications(controller.signal);
    return () => controller.abort();
  }, [loadApplications]);

  const toggle = (section: Section) => {
    if (applications.some((application) => application.section === section)) return;
    setSelected((current) => current.includes(section)
      ? current.filter((value) => value !== section)
      : [...current, section]);
    setError(null);
  };

  const submit = async () => {
    if (submitting || loading || loadingError) return;
    if (selected.length === 0) {
      setError("Select at least one care section to continue.");
      return;
    }

    const newSections = selected.filter(
      (section) => !applications.some((application) => application.section === section),
    );
    if (newSections.length === 0) {
      navigate("/caregiver/verification/status");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      for (const section of newSections) {
        const created = sectionFromMutation(await applySection(section));
        setApplications((current) => [...current, created]);
      }
      navigate("/caregiver/verification/status");
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <VerificationShell
      currentStep={3}
      note="Each care section is reviewed separately. You can apply to Elderly Care, Babysitting, or both."
    >
      <Card>
        <Eyebrow>Step 3 <span className="px-1">/</span> Care sections</Eyebrow>
        <h1 className="mt-2 font-heading text-2xl font-semibold text-primary">Where would you like to provide care?</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Select one or both sections. Each application receives its own review decision.</p>

        {loading && <p role="status" className="mt-4 text-sm text-muted">Loading your section applications…</p>}
        {loadingError && (
          <div className="mt-4 rounded-lg bg-[#fff1ed] p-3 text-sm text-coral-ink">
            <p role="alert">{loadingError}</p>
            <Button type="button" variant="secondary" className="mt-3" onClick={() => { void loadApplications(); }}>
              Try loading again
            </Button>
          </div>
        )}
        {error && <p role="alert" className="mt-4 rounded-lg bg-[#fff1ed] p-3 text-sm font-medium text-coral-ink">{error}</p>}

        <fieldset disabled={loading || submitting || Boolean(loadingError)} className="mt-5 space-y-3">
          <legend className="sr-only">Choose care sections</legend>
          {sectionOptions.map((option) => {
            const existing = applications.find((application) => application.section === option.value);
            return (
              <label
                key={option.value}
                className={`flex min-h-20 items-start gap-3 rounded-lg border p-4 ${
                  existing || selected.includes(option.value) ? "border-teal bg-page" : "border-border bg-white"
                } ${existing ? "cursor-not-allowed opacity-75" : "cursor-pointer"}`}
              >
                <input
                  type="checkbox"
                  className="mt-1 size-4 accent-[#2e7d7d]"
                  checked={selected.includes(option.value)}
                  disabled={Boolean(existing)}
                  onChange={() => toggle(option.value)}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-primary">{option.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-muted">{option.description}</span>
                </span>
                {existing && <StatusBadge status={existing.status} />}
              </label>
            );
          })}
        </fieldset>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            type="button"
            loading={submitting}
            disabled={loading || Boolean(loadingError)}
            onClick={() => { void submit(); }}
          >
            Continue
          </Button>
          <Link to="/caregiver/verification/documents" className="inline-flex min-h-11 items-center px-3 text-sm font-semibold text-teal">
            Back
          </Link>
        </div>
      </Card>
    </VerificationShell>
  );
}
