import { Router } from "express";
import { prisma } from "../../config/db";
import { AuthenticatedRequest, verifyJWT } from "../../middlewares/auth";
import { authorizeRoles } from "../../middlewares/rbac";
import { aiClient } from "../../integrations/aiClient";
import { fail, ok } from "../../utils/apiResponse";

const router = Router();
router.use(verifyJWT, authorizeRoles("SEEKER", "ADMIN"));

router.post("/", async (req: AuthenticatedRequest, res) => {
  const jobId = String(req.body?.jobId || "");
  if (!jobId) return fail(res, "jobId is required", 400);

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return fail(res, "Job not found", 404);

  const existing = await prisma.application.findUnique({
    where: { jobId_seekerId: { jobId, seekerId: req.user!.userId } },
  });
  if (existing) return fail(res, "You have already applied to this job", 409);

  const profile = await prisma.seekerProfile.findUnique({ where: { userId: req.user!.userId } });
  const match = await aiClient.matchCandidate({
    candidate_skills: profile ? JSON.parse(profile.skills || "[]") : [],
    candidate_text: profile ? `${profile.headline} ${profile.bio} ${profile.resumeText}` : "",
    candidate_experience_years: profile?.experienceYears ?? 0,
    job_title: job.title,
    job_skills: JSON.parse(job.skillsRequired || "[]"),
    job_description: job.description,
    job_experience_min: job.experienceMin,
  });

  const application = await prisma.application.create({
    data: {
      jobId,
      seekerId: req.user!.userId,
      status: "APPLIED",
      matchScore: match.match_score,
      matchedSkills: JSON.stringify(match.matched_skills),
      missingSkills: JSON.stringify(match.missing_skills),
      aiSummary: match.ai_summary,
    },
  });

  return ok(res, application, 201);
});

router.get("/me", async (req: AuthenticatedRequest, res) => {
  const apps = await prisma.application.findMany({
    where: { seekerId: req.user!.userId },
    include: { job: { include: { company: true } } },
    orderBy: { createdAt: "desc" },
  });
  return ok(
    res,
    apps.map((a) => ({
      ...a,
      matchedSkills: JSON.parse(a.matchedSkills || "[]"),
      missingSkills: JSON.parse(a.missingSkills || "[]"),
    }))
  );
});

router.patch("/:id/withdraw", async (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const app = await prisma.application.findUnique({ where: { id } });
  if (!app || app.seekerId !== req.user!.userId) {
    return fail(res, "Application not found", 404);
  }
  const updated = await prisma.application.update({
    where: { id: app.id },
    data: { status: "WITHDRAWN" },
  });
  return ok(res, updated);
});

export default router;
