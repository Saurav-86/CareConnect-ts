import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaClient, Role } from "@prisma/client";
import { createApp } from "../src/app";
import { signToken } from "../src/lib/jwt";
import { profileSchema } from "../src/modules/vendor/schema";
import { createProfile, getDocumentFile } from "../src/modules/vendor/service";
import { detectFileType } from "../src/lib/upload";
import { resubmitSection } from "../src/modules/vendor/service";
import { reject } from "../src/modules/admin/service";

const prisma = new PrismaClient();
const app = createApp();

const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const ids = { customer: "", vendor: "", vendor2: "", admin: "", profile: "", profile2: "", section: "" };

beforeAll(async () => {
  const customer = await prisma.user.create({ data: { name: "Test Customer", email: `customer-${suffix}@example.com`, role: "CUSTOMER", authProvider: "LOCAL", passwordHash: "hash" } });
  const vendor = await prisma.user.create({ data: { name: "Test Vendor", email: `vendor-${suffix}@example.com`, role: "VENDOR", authProvider: "LOCAL", passwordHash: "hash" } });
  const vendor2 = await prisma.user.create({ data: { name: "Test Vendor 2", email: `vendor2-${suffix}@example.com`, role: "VENDOR", authProvider: "LOCAL", passwordHash: "hash" } });
  const admin = await prisma.user.create({ data: { name: "Test Admin", email: `admin-${suffix}@example.com`, role: "ADMIN", authProvider: "LOCAL", passwordHash: "hash" } });
  ids.customer = customer.id;
  ids.vendor = vendor.id;
  ids.vendor2 = vendor2.id;
  ids.admin = admin.id;
  const profile = await prisma.vendorProfile.create({ data: { userId: vendor.id, panNumber: `1${suffix.replace(/\D/g, "").padEnd(8, "0").slice(0, 8)}`, dateOfBirth: new Date("2000-01-01") } });
  const profile2 = await prisma.vendorProfile.create({ data: { userId: vendor2.id, panNumber: `2${suffix.replace(/\D/g, "").padEnd(8, "1").slice(0, 8)}`, dateOfBirth: new Date("2000-01-01") } });
  ids.profile = profile.id;
  ids.profile2 = profile2.id;
  const section = await prisma.vendorSection.create({ data: { vendorId: profile.id, section: "ELDERLY", status: "REVOKED", revokeReason: "test", revokedBy: admin.id, revokedAt: new Date(), attemptCount: 3 } });
  ids.section = section.id;
});

afterAll(async () => {
  await prisma.vendorDocument.deleteMany({ where: { vendorId: { in: [ids.profile, ids.profile2] } } });
  await prisma.vendorSection.deleteMany({ where: { vendorId: { in: [ids.profile, ids.profile2] } } });
  await prisma.vendorProfile.deleteMany({ where: { id: { in: [ids.profile, ids.profile2] } } });
  await prisma.user.deleteMany({ where: { id: { in: [ids.customer, ids.vendor, ids.vendor2, ids.admin] } } });
  await prisma.$disconnect();
});

describe("Increment 1 critical paths", () => {
  it("serves public static pages", async () => {
    expect((await request(app).get("/api/v1/pages/about")).status).toBe(200);
    expect((await request(app).get("/api/v1/pages/privacy")).status).toBe(200);
  });

  it("blocks ADMIN registration", async () => {
    const response = await request(app).post("/api/v1/auth/register").send({
      name: "Hacker", email: `hacker-${suffix}@example.com`, password: "password123", role: "ADMIN",
    });
    expect(response.status).toBe(400);
  });

  it("returns the same credential failure for unknown users", async () => {
    const response = await request(app).post("/api/v1/auth/login").send({
      email: `unknown-${suffix}@example.com`, password: "wrong-password",
    });
    expect(response.status).toBe(401);
  });

  it("rejects under-18 vendors", async () => {
    await expect(createProfile(ids.vendor, { panNumber: "123456789", dateOfBirth: "2020-01-01" })).rejects.toMatchObject({ code: "UNDERAGE" });
  });

  it("rejects invalid PAN values", () => {
    expect(profileSchema.safeParse({ panNumber: "ABC123", dateOfBirth: "2000-01-01" }).success).toBe(false);
  });

  it("validates file signatures", () => {
    expect(detectFileType(Buffer.from([0xff, 0xd8, 0xff]), "image/jpeg")?.fileType).toBe("JPG");
    expect(detectFileType(Buffer.from("not-a-pdf"), "application/pdf")).toBeNull();
  });

  it("blocks customer vendor and admin routes", async () => {
    const token = signToken({ sub: ids.customer, role: "CUSTOMER" });
    expect((await request(app).get("/api/v1/vendor/profile").set("Authorization", `Bearer ${token}`)).status).toBe(403);
    expect((await request(app).get("/api/v1/admin/verifications").set("Authorization", `Bearer ${token}`)).status).toBe(403);
  });

  it("prevents one vendor reading another vendor document", async () => {
    const document = await prisma.vendorDocument.create({
      data: { vendorId: ids.profile2, docType: "PHOTO", filePath: "/private/test.jpg", fileType: "JPG", fileSize: 10 },
    });
    await expect(getDocumentFile(ids.vendor, "VENDOR", document.id)).rejects.toMatchObject({ status: 403 });
  });

  it("blocks resubmission of revoked sections", async () => {
    await expect(resubmitSection(ids.vendor, "ELDERLY")).rejects.toMatchObject({ code: "SECTION_REVOKED", status: 403 });
  });

  it("reject validation requires a reason", async () => {
    const token = signToken({ sub: ids.admin, role: "ADMIN" });
    const response = await request(app).post(`/api/v1/admin/verifications/${ids.section}/reject`).set("Authorization", `Bearer ${token}`).send({});
    expect(response.status).toBe(400);
  });

  it("rejects invalid approve transitions", async () => {
    await expect(reject(ids.section, ids.admin, "reason")).rejects.toMatchObject({ status: 409 });
  });
});
