export type SectionStatus = "PENDING" | "APPROVED" | "REJECTED" | "REVOKED";

const statusStyles: Record<SectionStatus, { label: string; className: string; mark: string }> = {
  PENDING: { label: "Pending", className: "bg-[#edf1f1] text-muted", mark: "◷" },
  APPROVED: { label: "Approved", className: "bg-[#e2f0ed] text-primary", mark: "✓" },
  REJECTED: { label: "Rejected", className: "bg-[#fbe5de] text-[#8f3621]", mark: "×" },
  REVOKED: { label: "Revoked", className: "bg-[#e6e9e9] text-[#536363]", mark: "–" },
};

export function StatusBadge({ status }: { status: SectionStatus }) {
  const { label, className, mark } = statusStyles[status];
  return (
    <span className={`inline-flex min-h-7 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${className}`}>
      <span aria-hidden="true">{mark}</span>
      {label}
    </span>
  );
}
