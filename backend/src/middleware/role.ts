import type { RequestHandler } from "express";
import type { Role } from "@prisma/client";
import { AppError } from "../lib/errors";

export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError(401, "UNAUTHORIZED", "Authentication required"));
    if (!roles.includes(req.user.role)) return next(new AppError(403, "FORBIDDEN", "Insufficient role"));
    next();
  };
}
