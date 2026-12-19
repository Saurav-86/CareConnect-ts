import type {
  DocType,
  Section,
  UploadedDocument,
  VendorDocument,
  VendorProfile,
  VendorSection,
  VendorSectionMutation,
} from "../../types/api";
import { apiBlob, apiRequest } from "./client";

export const createProfile = (input: { panNumber: string; dateOfBirth: string }) =>
  apiRequest<VendorProfile>("/vendor/profile", { method: "POST", body: JSON.stringify(input) });

export const getProfile = (signal?: AbortSignal) => apiRequest<VendorProfile>("/vendor/profile", { signal });

export function uploadDocument(docType: DocType, file: File, section?: Section) {
  const body = new FormData();
  body.set("docType", docType);
  body.set("file", file);
  if (section) body.set("section", section);
  return apiRequest<UploadedDocument>("/vendor/documents", { method: "POST", body });
}

export const listDocuments = (signal?: AbortSignal) => apiRequest<VendorDocument[]>("/vendor/documents", { signal });
export const getDocumentFile = (id: string, signal?: AbortSignal) => apiBlob(`/vendor/documents/${encodeURIComponent(id)}/file`, signal);

export const applySection = (section: Section) =>
  apiRequest<VendorSectionMutation>(`/vendor/sections/${section}/apply`, { method: "POST" });

export const resubmitSection = (section: Section) =>
  apiRequest<VendorSectionMutation>(`/vendor/sections/${section}/resubmit`, { method: "POST" });

export const listSections = (signal?: AbortSignal) => apiRequest<VendorSection[]>("/vendor/sections", { signal });
