import jwt from "jsonwebtoken";
import { env } from "./env";

export interface JwtPayload {
  sub: string;
  role: "CUSTOMER" | "VENDOR" | "ADMIN";
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: "24h" });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
}
