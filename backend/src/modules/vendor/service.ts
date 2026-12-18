import fs from "fs/promises";
import path from "path";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../lib/errors";
import { detectFileType, privateUploadDir } from "../../lib/upload";
import { profileDto } from "./dto";

export async function createProfile(userId: string, input: { panNumber: string; dateOfBirth: string }) {
  const dob = new Date(`${input.dateOfBirth}T00:00:00.000Z`);
  if (Number.isNaN(dob.getTime())) throw new AppError(400, "VALIDATION_ERROR", "Invalid date of birth");
  const today = new Date();
  let age = today.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = today.getUTCMonth() - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getUTCDate() < dob.getUTCDate())) age--;
  if (age < 18) throw new AppError(400, "UNDERAGE", "Vendor must be at least 18 years old");
  const profile = await prisma.vendorProfile.create({
    data: { userId, panNumber: input.panNumber, dateOfBirth: dob },
  });
  return profileDto(profile);
}

export async function getProfile(userId: string) {
  const profile = await prisma.vendorProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError(404, "VENDOR_PROFILE_NOT_FOUND", "Vendor profile not found");
  return profileDto(profile);
}

export async function uploadDocument(
  userId: string,
  input: { docType: "CITIZENSHIP" | "PAN" | "PHOTO" | "QUALIFICATION"; section?: "ELDERLY" | "BABYSITTING" | undefined },
  file: Express.Multer.File | undefined,
) {
  if (!file) throw new AppError(400, "INVALID_FILE", "File is required");
  if (input.docType === "QUALIFICATION" ? !input.section : input.section) {
    throw new AppError(400, "VALIDATION_ERROR", input.docType === "QUALIFICATION"
      ? "Section is required for qualification documents"
      : "Section must be omitted for identity documents");
  }
  const detected = detectFileType(file.buffer, file.mimetype);
  if (!detected) throw new AppError(400, "INVALID_FILE_TYPE", "Only JPG, PNG and PDF files are allowed");

  const profile = await prisma.vendorProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError(404, "VENDOR_PROFILE_NOT_FOUND", "Vendor profile not found");

  const dir = privateUploadDir(profile.id);
  await fs.mkdir(dir, { recursive: true });
  const filename = `${input.docType}_${Date.now()}_${process.pid}.${detected.ext}`;
  const fullPath = path.join(dir, filename);
  await fs.writeFile(fullPath, file.buffer, { mode: 0o600 });

  try {
    const document = await prisma.vendorDocument.create({
      data: {
        vendorId: profile.id,
        docType: input.docType,
        section: input.docType === "QUALIFICATION" && input.section ? input.section : null,
        filePath: fullPath,
        fileType: detected.fileType,
        fileSize: file.size,
      },
    });
    return {
      id: document.id,
      docType: document.docType,
      section: document.section,
      fileSize: document.fileSize,
      uploadedAt: document.uploadedAt.toISOString(),
      fileUrl: `/api/v1/vendor/documents/${document.id}/file`,
    };
  } catch (error) {
    await fs.unlink(fullPath).catch(() => undefined);
    throw error;
  }
}

export async function listDocuments(userId: string) {
  const profile = await prisma.vendorProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError(404, "VENDOR_PROFILE_NOT_FOUND", "Vendor profile not found");
  const documents = await prisma.vendorDocument.findMany({
    where: { vendorId: profile.id },
    orderBy: { uploadedAt: "desc" },
  });
  return documents.map((document) => ({
    id: document.id,
    docType: document.docType,
    section: document.section,
    mimeType: document.fileType === "JPG" ? "image/jpeg" : document.fileType === "PNG" ? "image/png" : "application/pdf",
    size: document.fileSize,
    uploadedAt: document.uploadedAt.toISOString(),
    fileUrl: `/api/v1/vendor/documents/${document.id}/file`,
  }));
}

export async function getDocumentFile(userId: string, role: "CUSTOMER" | "VENDOR" | "ADMIN", documentId: string) {
  const document = await prisma.vendorDocument.findUnique({ where: { id: documentId } });
  if (!document) throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  if (role !== "ADMIN") {
    const profile = await prisma.vendorProfile.findUnique({ where: { userId } });
    if (!profile || profile.id !== document.vendorId) {
      throw new AppError(403, "FORBIDDEN", "You cannot access another vendor's document");
    }
  }
  const uploadRoot = path.resolve(process.cwd(), "uploads");
  const resolved = path.resolve(document.filePath);
  if (resolved !== uploadRoot && !resolved.startsWith(`${uploadRoot}${path.sep}`)) {
    throw new AppError(500, "INVALID_FILE_PATH", "Stored document path is invalid");
  }
  return document;
}

export async function applySection(userId: string, section: "ELDERLY" | "BABYSITTING") {
  const profile = await prisma.vendorProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError(404, "VENDOR_PROFILE_NOT_FOUND", "Vendor profile not found");
  const identityTypes = ["CITIZENSHIP", "PAN", "PHOTO"] as const;
  const documents = await prisma.vendorDocument.findMany({ where: { vendorId: profile.id, docType: { in: [...identityTypes] } } });
  if (new Set(documents.map((document) => document.docType)).size !== 3) {
    throw new AppError(400, "INCOMPLETE_DOCUMENTS", "CITIZENSHIP, PAN and PHOTO documents are required");
  }
  const existing = await prisma.vendorSection.findUnique({ where: { vendorId_section: { vendorId: profile.id, section } } });
  if (existing?.status === "PENDING" || existing?.status === "APPROVED") {
    throw new AppError(409, "SECTION_ALREADY_APPLIED", "Section is already pending or approved");
  }
  if (existing?.status === "REVOKED") throw new AppError(403, "SECTION_REVOKED", "Section is revoked; please contact an admin");
  if (existing?.status === "REJECTED") throw new AppError(409, "USE_RESUBMIT", "Use the resubmit route for a rejected section");
  const now = new Date();
  return prisma.vendorSection.create({
    data: { vendorId: profile.id, section, status: "PENDING", attemptCount: 1, submittedAt: now },
  });
}

export async function resubmitSection(userId: string, section: "ELDERLY" | "BABYSITTING") {
  const profile = await prisma.vendorProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError(404, "VENDOR_PROFILE_NOT_FOUND", "Vendor profile not found");
  const existing = await prisma.vendorSection.findUnique({ where: { vendorId_section: { vendorId: profile.id, section } } });
  if (!existing) throw new AppError(404, "SECTION_NOT_FOUND", "Section application not found");
  if (existing.status === "REVOKED") throw new AppError(403, "SECTION_REVOKED", "Section is revoked; please contact an admin");
  if (existing.status !== "REJECTED") throw new AppError(409, "INVALID_SECTION_STATE", "Only rejected sections can be resubmitted");
  if (existing.attemptCount >= 3) throw new AppError(403, "RESUBMIT_LIMIT_REACHED", "Resubmit limit reached; please contact an admin");
  return prisma.vendorSection.update({
    where: { id: existing.id },
    data: { status: "PENDING", attemptCount: existing.attemptCount + 1, submittedAt: new Date(), rejectionReason: null },
  });
}

export async function listSections(userId: string) {
  const profile = await prisma.vendorProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError(404, "VENDOR_PROFILE_NOT_FOUND", "Vendor profile not found");
  const sections = await prisma.vendorSection.findMany({ where: { vendorId: profile.id }, orderBy: { submittedAt: "desc" } });
  return sections.map((item) => ({
    id: item.id,
    section: item.section,
    status: item.status,
    attemptCount: item.attemptCount,
    rejectionReason: item.rejectionReason,
    revokeReason: item.revokeReason,
    qualified: item.qualified,
  }));
}
