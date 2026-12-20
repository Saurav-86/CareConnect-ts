import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AdminShell } from "../../components/layout/AdminShell";
import { ResponsiveTable, type TableColumn } from "../../components/layout/ResponsiveTable";
import { Button, Field, StatusBadge } from "../../components/ui";
import { listVerifications } from "../../lib/api/admin";
import { ApiError } from "../../lib/api/client";
import type { AdminVerification, Section, SectionStatus } from "../../types/api";

const PAGE_SIZE = 100;

const sectionOptions: Array<{ value: Section; label: string }> = [
  { value: "ELDERLY", label: "Elderly Care" },
  { value: "BABYSITTING", label: "Babysitting" },
];

const statusOptions: Array<{ value: SectionStatus; label: string }> = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

function sectionName(section: Section): string {
  return section === "ELDERLY" ? "Elderly Care" : "Babysitting";
}

function submittedDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function errorMessage(error: unknown): string {
  return error instanceof ApiError || error instanceof Error
    ? error.message
    : "We couldn't load verification applications. Please try again.";
}

export default function VerificationQueuePage() {
  const [section, setSection] = useState<Section | "">("");
  const [status, setStatus] = useState<SectionStatus | "PENDING" | "">("PENDING");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [applications, setApplications] = useState<AdminVerification[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadVerifications = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setLoadError(null);
    try {
      const result = await listVerifications({
        section: section || undefined,
        status: status || undefined,
        page,
        limit: PAGE_SIZE,
      }, signal);
      setApplications(result.data);
      setTotalPages(Math.max(result.meta.totalPages, 1));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setLoadError(errorMessage(error));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [page, section, status]);

  useEffect(() => {
    const controller = new AbortController();
    void loadVerifications(controller.signal);
    return () => controller.abort();
  }, [loadVerifications]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return applications;
    return applications.filter((application) =>
      application.vendorName.toLowerCase().includes(query) ||
      application.id.toLowerCase().includes(query),
    );
  }, [applications, search]);

  const columns: TableColumn<AdminVerification>[] = [
    {
      key: "applicant",
      header: "Applicant",
      render: (application) => (
        <div>
          <p className="font-semibold">{application.vendorName}</p>
          <p className="mt-1 text-xs text-muted">ID {application.id.slice(0, 8)}</p>
        </div>
      ),
    },
    {
      key: "section",
      header: "Care section",
      render: (application) => sectionName(application.section),
    },
    {
      key: "status",
      header: "Status",
      render: (application) => <StatusBadge status={application.status} />,
    },
    {
      key: "submitted",
      header: "Submitted",
      render: (application) => submittedDate(application.submittedAt),
    },
    {
      key: "review",
      header: "Application",
      render: (application) => (
        <Link
          to={`/admin/verification/${encodeURIComponent(application.id)}`}
          className="font-semibold text-teal underline-offset-2 hover:underline"
        >
          Review
        </Link>
      ),
    },
  ];

  return (
    <AdminShell>
      <section aria-labelledby="verification-queue-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Caregiver review</p>
            <h1 id="verification-queue-title" className="mt-1 font-heading text-2xl font-semibold text-primary">
              Verification queue
            </h1>
          </div>
          <p className="text-sm text-muted">Review submitted caregiver applications by section.</p>
        </div>

        <div className="mt-5 grid gap-3 rounded-[10px] border border-border bg-white p-4 sm:grid-cols-3">
          <div>
            <label htmlFor="verification-section-filter" className="mb-1.5 block text-sm font-semibold text-ink">
              Care section
            </label>
            <select
              id="verification-section-filter"
              className="min-h-11 w-full rounded-lg border border-border bg-white px-3 text-base text-ink"
              value={section}
              onChange={(event) => {
                setSection(event.currentTarget.value as Section | "");
                setPage(1);
              }}
            >
              <option value="">All sections</option>
              {sectionOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="verification-status-filter" className="mb-1.5 block text-sm font-semibold text-ink">
              Status
            </label>
            <select
              id="verification-status-filter"
              className="min-h-11 w-full rounded-lg border border-border bg-white px-3 text-base text-ink"
              value={status}
              onChange={(event) => {
                setStatus(event.currentTarget.value as SectionStatus | "");
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>
          <Field
            id="verification-search"
            label="Search this page"
            type="search"
            placeholder="Applicant name or application ID"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            helperText="Searches the applications on this page."
          />
        </div>

        {loading && <p role="status" className="mt-5 text-sm text-muted">Loading applications…</p>}
        {loadError && (
          <div className="mt-5 rounded-lg border border-coral bg-[#fff1ed] p-4">
            <p role="alert" className="text-sm text-coral-ink">{loadError}</p>
            <Button type="button" variant="secondary" className="mt-3" onClick={() => { void loadVerifications(); }}>
              Try again
            </Button>
          </div>
        )}
        {!loading && !loadError && (
          <div className="mt-5">
            <ResponsiveTable
              rows={filteredApplications}
              columns={columns}
              getRowKey={(application) => application.id}
              emptyMessage={search.trim() ? "No applications match your filters and search." : "No applications match your filters."}
              renderCard={(application) => (
                <article className="rounded-lg border border-border bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold text-primary">{application.vendorName}</h2>
                      <p className="mt-1 text-xs text-muted">ID {application.id.slice(0, 8)}</p>
                    </div>
                    <StatusBadge status={application.status} />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-muted">Care section</dt>
                      <dd className="mt-1 text-ink">{sectionName(application.section)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">Submitted</dt>
                      <dd className="mt-1 text-ink">{submittedDate(application.submittedAt)}</dd>
                    </div>
                  </dl>
                  <Link
                    to={`/admin/verification/${encodeURIComponent(application.id)}`}
                    className="mt-4 inline-flex min-h-11 items-center font-semibold text-teal underline-offset-2 hover:underline"
                  >
                    Review application
                  </Link>
                </article>
              )}
            />
            {totalPages > 1 && (
              <nav aria-label="Verification queue pages" className="mt-4 flex items-center justify-between gap-3">
                <Button type="button" variant="secondary" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
                  Previous
                </Button>
                <p aria-live="polite" className="text-sm text-muted">Page {page} of {totalPages}</p>
                <Button type="button" variant="secondary" disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>
                  Next
                </Button>
              </nav>
            )}
          </div>
        )}
      </section>
    </AdminShell>
  );
}
