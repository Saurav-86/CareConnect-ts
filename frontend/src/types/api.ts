export type Role = "CUSTOMER" | "VENDOR" | "ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "DEACTIVATED";
export type Section = "ELDERLY" | "BABYSITTING";
export type DocType = "CITIZENSHIP" | "PAN" | "PHOTO" | "QUALIFICATION";
export type SectionStatus = "PENDING" | "APPROVED" | "REJECTED" | "REVOKED";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
};

export type AuthResponse = { token: string; user: User };
export type GoogleAuthResult = AuthResponse | { roleRequired: true };

export type VendorProfile = {
  id: string;
  panNumber: string;
  dateOfBirth: string;
  suspended: boolean;
  ratingAvg: string | null;
  createdAt: string;
  updatedAt: string;
};

export type VendorDocument = {
  id: string;
  docType: DocType;
  section: Section | null;
  mimeType: string;
  size: number;
  uploadedAt: string;
  fileUrl: string;
};

export type UploadedDocument = {
  id: string;
  docType: DocType;
  section: Section | null;
  fileSize: number;
  uploadedAt: string;
  fileUrl: string;
};

export type VendorSection = {
  id: string;
  section: Section;
  status: SectionStatus;
  attemptCount: number;
  rejectionReason: string | null;
  revokeReason: string | null;
  qualified: boolean;
};

export type VendorSectionMutation = {
  id: string;
  vendorId: string;
  section: Section;
  status: SectionStatus;
  qualified: boolean;
  attemptCount: number;
  rejectionReason: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  submittedAt: string;
  revokeReason: string | null;
  revokedBy: string | null;
  revokedAt: string | null;
};

export type AdminVerification = {
  id: string;
  vendorName: string;
  section: Section;
  submittedAt: string;
  attempt: number;
  status: SectionStatus;
};

export type AdminVerificationPage = {
  data: AdminVerification[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export type AdminVerificationDetail = {
  id: string;
  vendorName: string;
  email: string;
  panNumber: string;
  dateOfBirth: string;
  section: Section;
  status: SectionStatus;
  attempt: number;
  rejectionReason: string | null;
  revokeReason: string | null;
  qualified: boolean;
  documents: Array<{
    id: string;
    docType: DocType;
    section: Section | null;
    fileUrl: string;
  }>;
};

export type PageContent = { title: string; content: string };
export type ApiErrorBody = { error: { code: string; message: string } };
