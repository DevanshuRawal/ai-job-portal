import { Router } from "express";
import { prisma } from "../../config/db";
import { AuthenticatedRequest, optionalJWT, verifyJWT } from "../../middlewares/auth";
import { aiClient } from "../../integrations/aiClient";
import { fail, ok } from "../../utils/apiResponse";

const router = Router();

router.get("/", optionalJWT, async (req: AuthenticatedRequest, res) => {
  const keyword = String(req.query.keyword || "").trim();
  const location = String(req.query.location || "").trim();
  const jobType = String(req.query.jobType || "").trim();
  const workMode = String(req.query.workMode || "").trim();
  const minSalaryLpa = req.query.minSalaryLpa ? Number(req.query.minSalaryLpa) : null;
  const maxExperience = req.query.maxExperience !== undefined && req.query.maxExperience !== ""
    ? Number(req.query.maxExperience)
    : null;

  const keywordTerms = keyword
    ? keyword.toLowerCase() === "engineering"
      ? [keyword, "Engineer"]
      : [keyword]
    : [];

  const jobs = await prisma.job.findMany({
    where: {
      status: "ACTIVE",
      moderationStatus: "APPROVED",
      ...(keywordTerms.length > 0
        ? {
            OR: keywordTerms.flatMap((term) => [
              { title: { contains: term } },
              { description: { contains: term } },
              { skillsRequired: { contains: term } },
              { company: { name: { contains: term } } },
            ]),
          }
        : {}),
      ...(location ? { location: { contains: location } } : {}),
      ...(workMode ? { location: { contains: workMode } } : {}),
      ...(jobType ? { jobType } : {}),
      ...(minSalaryLpa !== null && !Number.isNaN(minSalaryLpa)
        ? { salaryMax: { gte: minSalaryLpa * 100000 } }
        : {}),
      ...(maxExperience !== null && !Number.isNaN(maxExperience)
        ? { experienceMin: { lte: maxExperience } }
        : {}),
    },
    include: { company: true },
    orderBy: { createdAt: "desc" },
  });

  const profile = req.user
    ? await prisma.seekerProfile.findUnique({ where: { userId: req.user.userId } })
    : null;
  const candidateSkills: string[] = profile ? JSON.parse(profile.skills || "[]") : [];
  const candidateSkillsLower = candidateSkills.map((s) => s.toLowerCase());

  const enriched = jobs.map((job) => {
    const skillsRequired: string[] = JSON.parse(job.skillsRequired || "[]");
    if (!profile) {
      return { ...job, skillsRequired, match: null };
    }
    const matched_skills = skillsRequired.filter((s) =>
      candidateSkillsLower.some((cs) => cs.includes(s.toLowerCase()) || s.toLowerCase().includes(cs))
    );
    const missing_skills = skillsRequired.filter((s) => !matched_skills.includes(s));
    const ratio = skillsRequired.length > 0 ? matched_skills.length / skillsRequired.length : 0.5;
    const match_score = Math.min(99, Math.max(15, Math.round(ratio * 100)));
    return {
      ...job,
      skillsRequired,
      match: {
        match_score,
        matched_skills,
        missing_skills,
        ai_summary: `Matched ${matched_skills.length} of ${skillsRequired.length} required skills.`,
      },
    };
  });

  return ok(res, enriched);
});

router.get("/recommended", verifyJWT, async (req: AuthenticatedRequest, res) => {
  const profile = await prisma.seekerProfile.findUnique({ where: { userId: req.user!.userId } });
  const candidateSkills: string[] = profile ? JSON.parse(profile.skills || "[]") : [];
  const candidateLower = new Set(candidateSkills.map((s) => s.toLowerCase()));

  const jobs = await prisma.job.findMany({
    where: { status: "ACTIVE", moderationStatus: "APPROVED" },
    include: { company: true },
    orderBy: { createdAt: "desc" },
  });

  // Fast pre-rank in Node.js so we only invoke the AI matcher on the top 16 candidates
  // instead of firing 1,200+ HTTP requests to the AI service.
  const preScored = jobs
    .map((job) => {
      const skillsRequired: string[] = JSON.parse(job.skillsRequired || "[]");
      const overlap = skillsRequired.filter((s) => candidateLower.has(s.toLowerCase())).length;
      const ratio = skillsRequired.length > 0 ? overlap / skillsRequired.length : 0;
      return { job, skillsRequired, preScore: overlap * 10 + ratio * 5 };
    })
    .sort((a, b) => b.preScore - a.preScore)
    .slice(0, 16);

  const matched = await Promise.all(
    preScored.map(async ({ job, skillsRequired }) => {
      const match = await aiClient.matchCandidate({
        candidate_skills: candidateSkills,
        candidate_text: profile ? `${profile.headline} ${profile.bio} ${profile.resumeText}` : "",
        candidate_experience_years: profile?.experienceYears ?? 0,
        job_title: job.title,
        job_skills: skillsRequired,
        job_description: job.description,
        job_experience_min: job.experienceMin,
      });
      return { ...job, skillsRequired, match };
    })
  );

  matched.sort((a, b) => (b.match?.match_score ?? 0) - (a.match?.match_score ?? 0));
  return ok(res, matched);
});

router.get("/:id", optionalJWT, async (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const job = await prisma.job.findUnique({
    where: { id },
    include: { company: true },
  });
  if (!job) return fail(res, "Job not found", 404);

  const profile = req.user
    ? await prisma.seekerProfile.findUnique({ where: { userId: req.user.userId } })
    : null;
  const skillsRequired: string[] = JSON.parse(job.skillsRequired || "[]");

  const match = profile
    ? await aiClient.matchCandidate({
        candidate_skills: JSON.parse(profile.skills || "[]"),
        candidate_text: `${profile.headline} ${profile.bio} ${profile.resumeText}`,
        candidate_experience_years: profile.experienceYears,
        job_title: job.title,
        job_skills: skillsRequired,
        job_description: job.description,
        job_experience_min: job.experienceMin,
      })
    : null;

  return ok(res, { ...job, skillsRequired, match });
});

export default router;
