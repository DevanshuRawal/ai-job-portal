import { Router } from "express";
import { prisma } from "../../config/db";
import { verifyJWT } from "../../middlewares/auth";
import { authorizeRoles } from "../../middlewares/rbac";
import { ok } from "../../utils/apiResponse";
import { buildQaSummary } from "./qaReports.service";

const router = Router();
router.use(verifyJWT, authorizeRoles("ADMIN"));

router.get("/overview", async (_req, res) => {
  const [totalUsers, seekers, recruiters, totalCompanies, totalJobs, totalApplications] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "SEEKER" } }),
      prisma.user.count({ where: { role: "RECRUITER" } }),
      prisma.company.count(),
      prisma.job.count(),
      prisma.application.count(),
    ]);

  return ok(res, {
    totalUsers,
    seekers,
    recruiters,
    totalCompanies,
    totalJobs,
    totalApplications,
  });
});

router.get("/companies", async (_req, res) => {
  const companies = await prisma.company.findMany({
    include: { recruiter: { select: { fullName: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
  return ok(res, companies);
});

router.patch("/companies/:id/moderate", async (req, res) => {
  const id = String(req.params.id);
  const status = String(req.body?.moderationStatus || "APPROVED");
  const updated = await prisma.company.update({
    where: { id },
    data: { moderationStatus: status },
  });
  return ok(res, updated);
});

router.get("/jobs", async (_req, res) => {
  const jobs = await prisma.job.findMany({
    include: { company: true, postedBy: { select: { fullName: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
  return ok(res, jobs);
});

router.patch("/jobs/:id/moderate", async (req, res) => {
  const id = String(req.params.id);
  const status = String(req.body?.moderationStatus || "APPROVED");
  const updated = await prisma.job.update({
    where: { id },
    data: { moderationStatus: status },
  });
  return ok(res, updated);
});

router.get("/users", async (_req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      isVerified: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return ok(res, users);
});

router.patch("/users/:id/status", async (req, res) => {
  const id = String(req.params.id);
  const isActive = Boolean(req.body?.isActive);
  const updated = await prisma.user.update({
    where: { id },
    data: { isActive },
    select: { id: true, fullName: true, email: true, role: true, isActive: true },
  });
  return ok(res, updated);
});

router.get("/qa-reports", async (_req, res) => {
  const [totalJobs, totalApplications, shortlistedOrOffered, matchAgg] = await Promise.all([
    prisma.job.count(),
    prisma.application.count(),
    prisma.application.count({
      where: { status: { in: ["SHORTLISTED", "INTERVIEW", "OFFERED"] } },
    }),
    prisma.application.aggregate({
      _avg: { matchScore: true },
    }),
  ]);

  const summary = buildQaSummary({
    totalJobs,
    totalApplications,
    shortlistedOrOffered,
    avgMatchScore: Math.round(matchAgg._avg.matchScore ?? 0),
  });

  return ok(res, summary);
});

export default router;
