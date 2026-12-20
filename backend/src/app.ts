import express from "express";
import helmet from "helmet";
import cors from "cors";
import { env } from "./lib/env";
import { errorHandler } from "./lib/errors";
import authRoutes from "./modules/auth/routes";
import vendorRoutes from "./modules/vendor/routes";
import adminRoutes from "./modules/admin/routes";
import pagesRoutes from "./modules/pages/routes";
import contactRoutes from "./routes/contactRoutes";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json({ limit: "100kb" }));

  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/vendor", vendorRoutes);
  app.use("/api/v1/admin", adminRoutes);
  app.use("/api/v1/pages", pagesRoutes);
  app.use("/api/v1/contact", contactRoutes);

  app.use(errorHandler);
  return app;
}
