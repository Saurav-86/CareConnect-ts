import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(72),
  role: z.enum(["CUSTOMER", "VENDOR"]),
  phone: z.string().trim().min(1).max(30).optional(),
  address: z.string().trim().min(1).max(300).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
});

export const googleSchema = z.object({
  idToken: z.string().min(1),
  role: z.enum(["CUSTOMER", "VENDOR"]).optional(),
});
