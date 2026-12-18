import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../lib/errors";
import { verifyToken } from "../lib/jwt";

export const auth: RequestHandler = async (req, _res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw new AppError(401, "UNAUTHORIZED", "Missing or invalid token");
    const token = header.slice(7);
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new AppError(401, "UNAUTHORIZED", "Invalid token");
    if (user.status !== "ACTIVE") throw new AppError(403, "ACCOUNT_INACTIVE", "Account is not active");
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    };
    next();
  } catch (error) {
    if (!(error instanceof AppError)) {
      return next(new AppError(401, "UNAUTHORIZED", "Missing or invalid token"));
    }
    next(error);
  }
};
