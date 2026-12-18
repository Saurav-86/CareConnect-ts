import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/errors";
import { loginSchema, registerSchema, googleSchema } from "./schema";
import * as service from "./service";
import { userSummary } from "./dto";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = registerSchema.parse(req.body);
  const user = await service.register(input);
  res.status(201).json(user);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body);
  res.json(await service.login(input));
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.status(204).send();
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  res.json(userSummary(req.user!));
});

export const google = asyncHandler(async (req: Request, res: Response) => {
  const input = googleSchema.parse(req.body);
  res.json(await service.googleLogin(input));
});
