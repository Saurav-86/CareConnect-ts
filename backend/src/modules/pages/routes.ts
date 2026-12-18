import { Router } from "express";

const router = Router();

router.get("/about", (_req, res) => {
  res.json({
    title: "About CareConnect",
    content: "CareConnect connects customers with verified care vendors.",
  });
});

router.get("/privacy", (_req, res) => {
  res.json({
    title: "Privacy",
    content: "CareConnect protects account and verification information.",
  });
});

export default router;
