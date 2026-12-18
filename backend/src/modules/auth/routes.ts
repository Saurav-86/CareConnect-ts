import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { auth } from "../../middleware/auth";
import * as controller from "./controller";

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });

router.post("/register", authLimiter, controller.register);
router.post("/login", authLimiter, controller.login);
router.post("/google", authLimiter, controller.google);
router.post("/logout", auth, controller.logout);
router.get("/me", auth, controller.me);

export default router;
