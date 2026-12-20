const PAN_NUMBER_PATTERN = /^\d{9}$/;

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  pdf: "application/pdf",
};

export const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;

export function getPanNumberError(value: string): string | null {
  return PAN_NUMBER_PATTERN.test(value) ? null : "Enter a 9-digit numeric PAN number.";
}

export function isAtLeast18(dateOfBirth: string, today = new Date()): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const normalized = new Date(Date.UTC(year, month - 1, day));
  if (
    normalized.getUTCFullYear() !== year ||
    normalized.getUTCMonth() + 1 !== month ||
    normalized.getUTCDate() !== day
  ) {
    return false;
  }

  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth() + 1;
  const todayDay = today.getDate();
  const birthdayPassed =
    todayMonth > month || (todayMonth === month && todayDay >= day);
  const age = todayYear - year - (birthdayPassed ? 0 : 1);
  return age >= 18;
}

export function latestEligibleDate(today = new Date()): string {
  const year = today.getFullYear() - 18;
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDocumentFileError(file: Pick<File, "name" | "type" | "size">): string | null {
  if (file.size > MAX_DOCUMENT_SIZE) return "Choose a file that is 5 MB or smaller.";

  const extension = file.name.split(".").pop()?.toLowerCase();
  const expectedMime = extension ? MIME_BY_EXTENSION[extension] : undefined;
  if (!expectedMime) return "Choose a JPG, PNG, or PDF file.";
  if (file.type && file.type.toLowerCase() !== expectedMime) {
    return "The file type does not match its extension. Choose a JPG, PNG, or PDF file.";
  }
  return null;
}
