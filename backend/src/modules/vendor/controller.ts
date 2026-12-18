import type { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler, AppError } from "../../lib/errors";
import { profileSchema, sectionParamSchema, documentSchema } from "./schema";
import * as service from "./service";

export const createProfile = asyncHandler(async (req: Request, res: Response) => {
  const input = profileSchema.parse(req.body);
  res.status(201).json(await service.createProfile(req.user!.id, input));
});

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  res.json(await service.getProfile(req.user!.id));
});

export const uploadDocument = asyncHandler(async (req: Request, res: Response) => {
  const input = documentSchema.parse({
    docType: req.body.docType,
    ...(req.body.section ? { section: req.body.section } : {}),
  });
  res.status(201).json(await service.uploadDocument(req.user!.id, input, req.file));
});

export const listDocuments = asyncHandler(async (req: Request, res: Response) => {
  res.json(await service.listDocuments(req.user!.id));
});

export const getDocumentFile = asyncHandler(async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id);
  const document = await service.getDocumentFile(req.user!.id, req.user!.role, id);
  const mime = document.fileType === "JPG" ? "image/jpeg" : document.fileType === "PNG" ? "image/png" : "application/pdf";
  res.setHeader("Content-Type", mime);
  res.setHeader("Content-Disposition", "inline");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.sendFile(document.filePath);
});

export const applySection = asyncHandler(async (req: Request, res: Response) => {
  const section = sectionParamSchema.parse(Array.isArray(req.params.section) ? req.params.section[0] : req.params.section);
  res.status(201).json(await service.applySection(req.user!.id, section));
});

export const resubmitSection = asyncHandler(async (req: Request, res: Response) => {
  const section = sectionParamSchema.parse(Array.isArray(req.params.section) ? req.params.section[0] : req.params.section);
  res.json(await service.resubmitSection(req.user!.id, section));
});

export const listSections = asyncHandler(async (req: Request, res: Response) => {
  res.json(await service.listSections(req.user!.id));
});
