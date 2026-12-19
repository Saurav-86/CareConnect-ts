import type {
  AdminVerificationDetail,
  AdminVerificationPage,
  Section,
  SectionStatus,
  VendorSectionMutation,
} from "../../types/api";
import { apiRequest } from "./client";

export type VerificationFilters = {
  status?: SectionStatus;
  section?: Section;
  page?: number;
  limit?: number;
};

export function listVerifications(filters: VerificationFilters, signal?: AbortSignal) {
  const query = new URLSearchParams();
  if (filters.status) query.set("status", filters.status);
  if (filters.section) query.set("section", filters.section);
  if (filters.page) query.set("page", String(filters.page));
  if (filters.limit) query.set("limit", String(filters.limit));
  return apiRequest<AdminVerificationPage>(`/admin/verifications?${query}`, { signal });
}

export const getVerification = (id: string, signal?: AbortSignal) =>
  apiRequest<AdminVerificationDetail>(`/admin/verifications/${encodeURIComponent(id)}`, { signal });

export const approveVerification = (id: string, qualified?: boolean) =>
  apiRequest<VendorSectionMutation>(`/admin/verifications/${encodeURIComponent(id)}/approve`, {
    method: "POST",
    body: JSON.stringify(qualified === undefined ? {} : { qualified }),
  });

export const rejectVerification = (id: string, reason: string) =>
  apiRequest<VendorSectionMutation>(`/admin/verifications/${encodeURIComponent(id)}/reject`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });

export const revokeVerification = (id: string, reason: string) =>
  apiRequest<VendorSectionMutation>(`/admin/verifications/${encodeURIComponent(id)}/revoke`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
