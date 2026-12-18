import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { asyncHandler } from "../../lib/errors";

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email(),
  message: z.string().trim().min(1).max(2000),
});

router.post("/contact", limiter, asyncHandler(async (req, res) => {
  const input = schema.parse(req.body);
  console.log("[contact]", JSON.stringify({ name: input.name, email: input.email, message: input.message }));
  res.status(202).json({ accepted: true });
}));

export default router;
