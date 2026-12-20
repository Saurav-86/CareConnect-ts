import { describe, expect, it } from "vitest";
import {
  getDocumentFileError,
  getPanNumberError,
  isAtLeast18,
  latestEligibleDate,
  MAX_DOCUMENT_SIZE,
} from "./caregiverValidation";

describe("caregiver validation", () => {
  it("accepts only a 9-digit PAN number", () => {
    expect(getPanNumberError("012345678")).toBeNull();
    expect(getPanNumberError("12345678")).toMatch(/9-digit/);
    expect(getPanNumberError("12345678A")).toMatch(/numeric/);
  });

  it("checks the eighteenth birthday and rejects invalid dates", () => {
    const today = new Date(2026, 11, 20);
    expect(isAtLeast18("2008-12-20", today)).toBe(true);
    expect(isAtLeast18("2008-12-21", today)).toBe(false);
    expect(isAtLeast18("2008-02-30", today)).toBe(false);
  });

  it("returns the latest eligible date for the date picker", () => {
    expect(latestEligibleDate(new Date(2026, 11, 20))).toBe("2008-12-20");
  });

  it("accepts only JPG, PNG, and PDF files up to 5 MB", () => {
    expect(getDocumentFileError({ name: "identity.jpg", type: "image/jpeg", size: MAX_DOCUMENT_SIZE })).toBeNull();
    expect(getDocumentFileError({ name: "identity.exe", type: "application/octet-stream", size: 10 })).toMatch(/JPG, PNG, or PDF/);
    expect(getDocumentFileError({ name: "identity.png", type: "application/pdf", size: 10 })).toMatch(/does not match/);
    expect(getDocumentFileError({ name: "identity.pdf", type: "application/pdf", size: MAX_DOCUMENT_SIZE + 1 })).toMatch(/5 MB/);
  });
});
