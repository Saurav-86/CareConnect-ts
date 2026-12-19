import bcrypt from "bcrypt";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../lib/errors";
import { signToken } from "../../lib/jwt";
import { env } from "../../lib/env";
import { userSummary } from "./dto";

export async function register(input: {
  name: string;
  email: string;
  password: string;
  role: "CUSTOMER" | "VENDOR";
  phone?: string | undefined;
  address?: string | undefined;
}) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      authProvider: "LOCAL",
      ...(input.phone ? { phone: input.phone } : {}),
      ...(input.address ? { address: input.address } : {}),
    },
  });
  return userSummary(user);
}

export async function login(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user?.passwordHash || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }
  if (user.status !== "ACTIVE") throw new AppError(403, "ACCOUNT_INACTIVE", "Account is not active");
  return { token: signToken({ sub: user.id, role: user.role }), user: userSummary(user) };
}

export async function googleLogin(input: { idToken: string; role?: "CUSTOMER" | "VENDOR" | undefined }) {
  if (!env.googleClientId) throw new AppError(503, "GOOGLE_AUTH_NOT_CONFIGURED", "Google sign-in is not configured");
  const client = new OAuth2Client(env.googleClientId);
  let ticket;
  try {
    ticket = await client.verifyIdToken({ idToken: input.idToken, audience: env.googleClientId });
  } catch {
    throw new AppError(401, "INVALID_GOOGLE_TOKEN", "Google sign-in could not be verified");
  }
  let payload;
  try {
    payload = ticket.getPayload();
  } catch {
    throw new AppError(401, "INVALID_GOOGLE_TOKEN", "Google sign-in could not be verified");
  }
  if (!payload?.sub || payload.email_verified !== true || !payload.email) {
    throw new AppError(401, "INVALID_GOOGLE_TOKEN", "Google sign-in could not be verified");
  }
  const email = payload.email.trim().toLowerCase();
  let user = await prisma.user.findUnique({ where: { googleId: payload.sub } });
  if (!user) {
    user = await prisma.user.findUnique({ where: { email } });
  }
  if (user) {
    if (user.googleId !== payload.sub) {
      await prisma.user.update({
        where: { id: user.id },
        data: { googleId: payload.sub, authProvider: "GOOGLE" },
      });
      user = await prisma.user.findUnique({ where: { id: user.id } });
    }
  } else {
    if (!input.role) {
      return { roleRequired: true };
    }
    user = await prisma.user.create({
      data: {
        name: payload.name ?? email,
        email,
        googleId: payload.sub,
        authProvider: "GOOGLE",
        role: input.role,
      },
    });
  }
  if (!user) throw new AppError(500, "INTERNAL_ERROR", "Unable to load user");
  if (user.status !== "ACTIVE") throw new AppError(403, "ACCOUNT_INACTIVE", "Account is not active");
  return { token: signToken({ sub: user.id, role: user.role }), user: userSummary(user) };
}
