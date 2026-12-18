import multer from "multer";
import path from "path";
import type { RequestHandler } from "express";
import { AppError } from "./errors";

export const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
}).single("file");

export const handleUpload: RequestHandler = (req, res, next) => {
  documentUpload(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      return next(new AppError(400, "INVALID_FILE", error.code === "LIMIT_FILE_SIZE" ? "File exceeds 5 MB" : error.message));
    }
    next(error);
  });
};

export function detectFileType(buffer: Buffer, claimedMime: string):
  | { fileType: "JPG"; mime: "image/jpeg"; ext: "jpg" }
  | { fileType: "PNG"; mime: "image/png"; ext: "png" }
  | { fileType: "PDF"; mime: "application/pdf"; ext: "pdf" }
  | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return claimedMime === "image/jpeg" ? { fileType: "JPG", mime: "image/jpeg", ext: "jpg" } : null;
  }
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return claimedMime === "image/png" ? { fileType: "PNG", mime: "image/png", ext: "png" } : null;
  }
  if (buffer.length >= 4 && buffer.subarray(0, 4).toString("ascii") === "%PDF") {
    return claimedMime === "application/pdf" ? { fileType: "PDF", mime: "application/pdf", ext: "pdf" } : null;
  }
  return null;
}

export function privateUploadDir(vendorId: string): string {
  return path.resolve(process.cwd(), "uploads", vendorId);
}
