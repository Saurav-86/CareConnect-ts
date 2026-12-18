import { z } from "zod";

export const profileSchema = z.object({
  panNumber: z.string().regex(/^\d{9}$/),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const sectionParamSchema = z.enum(["ELDERLY", "BABYSITTING"]);

export const documentSchema = z.object({
  docType: z.enum(["CITIZENSHIP", "PAN", "PHOTO", "QUALIFICATION"]),
  section: z.enum(["ELDERLY", "BABYSITTING"]).optional(),
});
