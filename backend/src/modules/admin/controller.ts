import type { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler, AppError } from "../../lib/errors";
import * as service from "./service";

const statusSchema = z.enum(["PENDING", "APPROVED", "REJECTED", "REVOKED"]).optional();
const sectionSchema = z.enum(["ELDERLY", "BABYSITTING"]).optional();

export const list = asyncHandler(async (req: Request, res: Response) => {
  const status = statusSchema.parse(req.query.status);
  const section = sectionSchema.parse(req.query.section);
  const page = z.coerce.number().int().min(1).parse(req.query.page ?? 1);
  const limit = z.coerce.number().int().min(1).max(100).parse(req.query.limit ?? 20);
  res.json(await service.listVerifications(page, limit, status, section));
});

export const detail = asyncHandler(async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id);
  res.json(await service.getVerification(id));
});

export const approve = asyncHandler(async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id);
  const body = z.object({ qualified: z.boolean().optional() }).parse(req.body);
  res.json(await service.approve(id, req.user!.id, body.qualified));
});

export const reject = asyncHandler(async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id);
  const body = z.object({ reason: z.string().trim().min(1).max(500) }).parse(req.body);
  res.json(await service.reject(id, req.user!.id, body.reason));
});

export const revoke = asyncHandler(async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id);
  const body = z.object({ reason: z.string().trim().min(1).max(500) }).parse(req.body);
  res.json(await service.revoke(id, req.user!.id, body.reason));
});
