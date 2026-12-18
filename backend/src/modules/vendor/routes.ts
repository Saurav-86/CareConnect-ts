import { Router } from "express";
import { auth } from "../../middleware/auth";
import { requireRole } from "../../middleware/role";
import { handleUpload } from "../../lib/upload";
import * as controller from "./controller";

const router = Router();
router.use(auth);

router.post("/profile", requireRole("VENDOR"), controller.createProfile);
router.get("/profile", requireRole("VENDOR"), controller.getProfile);
router.post("/documents", requireRole("VENDOR"), handleUpload, controller.uploadDocument);
router.get("/documents", requireRole("VENDOR"), controller.listDocuments);
router.get("/documents/:id/file", requireRole("VENDOR", "ADMIN"), controller.getDocumentFile);
router.post("/sections/:section/apply", requireRole("VENDOR"), controller.applySection);
router.post("/sections/:section/resubmit", requireRole("VENDOR"), controller.resubmitSection);
router.get("/sections", requireRole("VENDOR"), controller.listSections);

export default router;
