import { prisma } from "../../lib/prisma";
import { AppError } from "../../lib/errors";
import type { Section, SectionStatus } from "@prisma/client";

export async function listVerifications(page: number, limit: number, status?: SectionStatus, section?: Section) {
  const where = {
    ...(status ? { status } : {}),
    ...(section ? { section } : {}),
  };
  const [data, total] = await prisma.$transaction([
    prisma.vendorSection.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { submittedAt: "desc" },
      include: { vendor: { include: { user: true } } },
    }),
    prisma.vendorSection.count({ where }),
  ]);
  return {
    data: data.map((item) => ({
      id: item.id,
      vendorName: item.vendor.user.name,
      section: item.section,
      submittedAt: item.submittedAt.toISOString(),
      attempt: item.attemptCount,
      status: item.status,
    })),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getVerification(id: string) {
  const item = await prisma.vendorSection.findUnique({
    where: { id },
    include: { vendor: { include: { user: true, documents: true } } },
  });
  if (!item) throw new AppError(404, "VERIFICATION_NOT_FOUND", "Verification not found");
  const documents = item.vendor.documents.filter((document) =>
    document.docType !== "QUALIFICATION" || document.section === item.section,
  );
  return {
    id: item.id,
    vendorName: item.vendor.user.name,
    email: item.vendor.user.email,
    panNumber: item.vendor.panNumber,
    dateOfBirth: item.vendor.dateOfBirth.toISOString().slice(0, 10),
    section: item.section,
    status: item.status,
    attempt: item.attemptCount,
    rejectionReason: item.rejectionReason,
    revokeReason: item.revokeReason,
    qualified: item.qualified,
    documents: documents.map((document) => ({
      id: document.id,
      docType: document.docType,
      section: document.section,
      fileUrl: `/api/v1/vendor/documents/${document.id}/file`,
    })),
  };
}

export async function approve(id: string, adminId: string, qualified: boolean | undefined) {
  return prisma.$transaction(async (tx) => {
    const item = await tx.vendorSection.findUnique({ where: { id } });
    if (!item) throw new AppError(404, "VERIFICATION_NOT_FOUND", "Verification not found");
    if (item.status !== "PENDING") throw new AppError(409, "INVALID_STATE_TRANSITION", "Only pending sections can be approved");
    return tx.vendorSection.update({
      where: { id },
      data: {
        status: "APPROVED",
        qualified: item.section === "ELDERLY" ? Boolean(qualified) : false,
        rejectionReason: null,
        reviewedBy: adminId,
        reviewedAt: new Date(),
      },
    });
  });
}

export async function reject(id: string, adminId: string, reason: string) {
  return prisma.$transaction(async (tx) => {
    const item = await tx.vendorSection.findUnique({ where: { id } });
    if (!item) throw new AppError(404, "VERIFICATION_NOT_FOUND", "Verification not found");
    if (item.status !== "PENDING") throw new AppError(409, "INVALID_STATE_TRANSITION", "Only pending sections can be rejected");
    return tx.vendorSection.update({
      where: { id },
      data: { status: "REJECTED", rejectionReason: reason, reviewedBy: adminId, reviewedAt: new Date() },
    });
  });
}

export async function revoke(id: string, adminId: string, reason: string) {
  return prisma.$transaction(async (tx) => {
    const item = await tx.vendorSection.findUnique({ where: { id } });
    if (!item) throw new AppError(404, "VERIFICATION_NOT_FOUND", "Verification not found");
    if (item.status !== "APPROVED") throw new AppError(409, "INVALID_STATE_TRANSITION", "Only approved sections can be revoked");
    return tx.vendorSection.update({
      where: { id },
      data: {
        status: "REVOKED",
        qualified: false,
        revokeReason: reason,
        revokedBy: adminId,
        revokedAt: new Date(),
      },
    });
  });
}
