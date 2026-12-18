import { Router } from "express";
import { auth } from "../../middleware/auth";
import { requireRole } from "../../middleware/role";
import * as controller from "./controller";

const router = Router();
router.use(auth, requireRole("ADMIN"));

router.get("/verifications", controller.list);
router.get("/verifications/:id", controller.detail);
router.post("/verifications/:id/approve", controller.approve);
router.post("/verifications/:id/reject", controller.reject);
router.post("/verifications/:id/revoke", controller.revoke);

export default router;
