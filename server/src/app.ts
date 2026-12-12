import express from "express";
import cors from "cors";
import helmet from "helmet";
import { storageConfig } from "./config/storage";
import { apiRateLimit } from "./middlewares/rateLimit";
import { errorHandler } from "./middlewares/error";
import authRoutes from "./modules/auth/auth.routes";
import seekerRoutes from "./modules/seeker/seeker.routes";
import jobsRoutes from "./modules/jobs/jobs.routes";
import applicationsRoutes from "./modules/applications/applications.routes";
import recruiterRoutes from "./modules/recruiter/recruiter.routes";
import adminRoutes from "./modules/admin/admin.routes";

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "5mb" }));
app.use("/uploads", express.static(storageConfig.uploadDir));
app.use(apiRateLimit);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "server" });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/seeker", seekerRoutes);
app.use("/api/v1/jobs", jobsRoutes);
app.use("/api/v1/applications", applicationsRoutes);
app.use("/api/v1/recruiter", recruiterRoutes);
app.use("/api/v1/admin", adminRoutes);

app.use(errorHandler);

export default app;
