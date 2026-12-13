import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db";
import { AuthenticatedRequest, verifyJWT } from "../../middlewares/auth";
import { authorizeRoles } from "../../middlewares/rbac";
import { validate } from "../../middlewares/validate";
import { aiClient } from "../../integrations/aiClient";
import { fail, ok } from "../../utils/apiResponse";
import { sendApplicationStatusEmail } from "../../utils/email";
import { buildRecruiterCandidateDossier } from "../seeker/profileCompleteness.service";

const router = Router();
router.use(verifyJWT, authorizeRoles("RECRUITER", "ADMIN"));

const companySchema = z.object({
  name: z.string().min(2),
  website: z.string().optional(),
  industry: z.string().optional(),
  sizeLabel: z.string().optional(),
  description: z.string().optional(),
});

const jobSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  requirements: z.string().optional(),
  skillsRequired: z.array(z.string()).default([]),
  experienceMin: z.number().min(0).default(0),
  experienceMax: z.number().optional(),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  location: z.string().default("Remote"),
  jobType: z.string().default("FULL_TIME"),
});

router.get("/company", async (req: AuthenticatedRequest, res) => {
  const company = await prisma.company.findFirst({ where: { recruiterId: req.user!.userId } });
  return ok(res, company);
});

router.post("/company", validate(companySchema), async (req: AuthenticatedRequest, res) => {
  const existing = await prisma.company.findFirst({ where: { recruiterId: req.user!.userId } });
  if (existing) {
    const updated = await prisma.company.update({ where: { id: existing.id }, data: req.body });
    return ok(res, updated);
  }
  const created = await prisma.company.create({
    data: { ...req.body, recruiterId: req.user!.userId, moderationStatus: "APPROVED" },
  });
  return ok(res, created, 201);
});

router.get("/jobs", async (req: AuthenticatedRequest, res) => {
  const jobs = await prisma.job.findMany({
    where: { postedById: req.user!.userId },
    include: { company: true, _count: { select: { applications: true } } },
    orderBy: { createdAt: "desc" },
  });
  return ok(
    res,
    jobs.map((j) => ({ ...j, skillsRequired: JSON.parse(j.skillsRequired || "[]") }))
  );
});

router.post("/jobs", validate(jobSchema), async (req: AuthenticatedRequest, res) => {
  let company = await prisma.company.findFirst({ where: { recruiterId: req.user!.userId } });
  if (!company) {
    company = await prisma.company.create({
      data: {
        recruiterId: req.user!.userId,
        name: "My Company",
        moderationStatus: "APPROVED",
      },
    });
  }

  const job = await prisma.job.create({
    data: {
      ...req.body,
      skillsRequired: JSON.stringify(req.body.skillsRequired),
      companyId: company.id,
      postedById: req.user!.userId,
    },
  });
  return ok(res, { ...job, skillsRequired: req.body.skillsRequired }, 201);
});

router.patch("/jobs/:id", async (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job || (req.user!.role !== "ADMIN" && job.postedById !== req.user!.userId)) {
    return fail(res, "Job not found or forbidden", 404);
  }
  const updated = await prisma.job.update({
    where: { id: job.id },
    data: {
      ...(req.body.title ? { title: req.body.title } : {}),
      ...(req.body.description ? { description: req.body.description } : {}),
      ...(req.body.status ? { status: req.body.status } : {}),
      ...(req.body.location ? { location: req.body.location } : {}),
      ...(Array.isArray(req.body.skillsRequired)
        ? { skillsRequired: JSON.stringify(req.body.skillsRequired) }
        : {}),
    },
  });
  return ok(res, updated);
});

router.get("/jobs/:id/applicants", async (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job || (req.user!.role !== "ADMIN" && job.postedById !== req.user!.userId)) {
    return fail(res, "Job not found or forbidden", 404);
  }

  const apps = await prisma.application.findMany({
    where: { jobId: job.id },
    include: {
      seeker: { include: { seekerProfile: true } },
    },
    orderBy: [{ matchScore: "desc" }, { createdAt: "desc" }],
  });

  return ok(
    res,
    apps.map((a) => {
      const p = a.seeker.seekerProfile;
      const matchedSkills = JSON.parse(a.matchedSkills || "[]");
      const missingSkills = JSON.parse(a.missingSkills || "[]");
      return {
        ...a,
        matchedSkills,
        missingSkills,
        seeker: {
          id: a.seeker.id,
          fullName: a.seeker.fullName,
          email: a.seeker.email,
          headline: p?.headline || "",
          experienceYears: p?.experienceYears || 0,
        },
        dossier: buildRecruiterCandidateDossier(
          {
            userId: a.seeker.id,
            fullName: a.seeker.fullName,
            email: a.seeker.email,
            phone: p?.phone,
            avatarUrl: p?.avatarUrl,
            phoneVerified: p?.phoneVerified,
            emailVerified: p?.emailVerified,
            degreeTitle: p?.degreeTitle,
            college: p?.college,
            location: p?.location,
            gender: p?.gender,
            dob: p?.dob,
            experienceYears: p?.experienceYears,
            skills: p ? JSON.parse(p.skills || "[]") : [],
            education: p ? JSON.parse(p.education || "[]") : [],
            projects: p ? JSON.parse(p.projects || "[]") : [],
            internships: p ? JSON.parse(p.internships || "[]") : [],
            languages: p ? JSON.parse(p.languages || "[]") : [],
            accomplishments: p ? JSON.parse(p.accomplishments || "[]") : [],
            competitiveExams: p ? JSON.parse(p.competitiveExams || "[]") : [],
            employment: p ? JSON.parse(p.employment || "[]") : [],
            preferredJobType: p?.preferredJobType,
            availability: p?.availability,
            preferredLocations: p ? JSON.parse(p.preferredLocations || "[]") : [],
            bio: p?.bio,
            resumeUrl: p?.resumeUrl,
            atsScore: p?.atsScore,
          },
          {
            matchScore: a.matchScore,
            matchedSkills,
            missingSkills,
            aiSummary: a.aiSummary,
          }
        ),
      };
    })
  );
});

router.get("/candidates/:userId", async (req: AuthenticatedRequest, res) => {
  const userId = String(req.params.userId);
  const candidate = await prisma.user.findUnique({
    where: { id: userId },
    include: { seekerProfile: true },
  });
  if (!candidate) {
    return fail(res, "Candidate not found", 404);
  }
  const p = candidate.seekerProfile;
  const dossier = buildRecruiterCandidateDossier({
    userId: candidate.id,
    fullName: candidate.fullName,
    email: candidate.email,
    phone: p?.phone,
    avatarUrl: p?.avatarUrl,
    phoneVerified: p?.phoneVerified,
    emailVerified: p?.emailVerified,
    degreeTitle: p?.degreeTitle,
    college: p?.college,
    location: p?.location,
    gender: p?.gender,
    dob: p?.dob,
    experienceYears: p?.experienceYears,
    skills: p ? JSON.parse(p.skills || "[]") : [],
    education: p ? JSON.parse(p.education || "[]") : [],
    projects: p ? JSON.parse(p.projects || "[]") : [],
    internships: p ? JSON.parse(p.internships || "[]") : [],
    languages: p ? JSON.parse(p.languages || "[]") : [],
    accomplishments: p ? JSON.parse(p.accomplishments || "[]") : [],
    competitiveExams: p ? JSON.parse(p.competitiveExams || "[]") : [],
    employment: p ? JSON.parse(p.employment || "[]") : [],
    preferredJobType: p?.preferredJobType,
    availability: p?.availability,
    preferredLocations: p ? JSON.parse(p.preferredLocations || "[]") : [],
    bio: p?.bio,
    resumeUrl: p?.resumeUrl,
    atsScore: p?.atsScore,
  });
  return ok(res, dossier);
});

router.patch("/applications/:id", async (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const app = await prisma.application.findUnique({
    where: { id },
    include: { seeker: true },
  });
  if (!app) {
    return fail(res, "Application not found", 404);
  }
  const job = await prisma.job.findUnique({
    where: { id: app.jobId },
    include: { company: true },
  });
  if (!job || (req.user!.role !== "ADMIN" && job.postedById !== req.user!.userId)) {
    return fail(res, "Application not found or forbidden", 404);
  }
  const updated = await prisma.application.update({
    where: { id: app.id },
    data: {
      ...(req.body.status ? { status: req.body.status } : {}),
      ...(req.body.recruiterNotes !== undefined ? { recruiterNotes: String(req.body.recruiterNotes) } : {}),
    },
  });
  if (req.body.status && app.seekerId) {
    await prisma.seekerProfile.updateMany({
      where: { userId: app.seekerId },
      data: { profileViews: { increment: 1 } },
    });
  }

  if (req.body.status && app.seeker?.email) {
    await sendApplicationStatusEmail({
      to: app.seeker.email,
      candidateName: app.seeker.fullName,
      jobTitle: job.title,
      company: job.company?.name || "Hiring Company",
      status: updated.status,
    });
  }
  return ok(res, updated);
});

router.post("/talent-search", async (req: AuthenticatedRequest, res) => {
  const query = String(req.body?.query || "").trim();
  if (query.length < 2) return fail(res, "Search query is required", 400);

  const seekers = await prisma.user.findMany({
    where: { role: "SEEKER", isActive: true },
    include: { seekerProfile: true },
  });

  const results = await aiClient.talentSearch({
    query,
    candidates: seekers.map((s) => ({
      user_id: s.id,
      full_name: s.fullName,
      headline: s.seekerProfile?.headline || "",
      skills: s.seekerProfile ? JSON.parse(s.seekerProfile.skills || "[]") : [],
      experience_years: s.seekerProfile?.experienceYears || 0,
      resume_text: s.seekerProfile?.resumeText || s.seekerProfile?.bio || "",
    })),
  });

  // Increment real searchAppearances counter for matched candidates
  const resultList = Array.isArray(results)
    ? results
    : Array.isArray((results as { candidates?: unknown[] })?.candidates)
    ? (results as { candidates: Array<{ user_id?: string; match_score?: number }> }).candidates
    : [];
  const matchedUserIds = resultList
    .filter((r: { user_id?: string; match_score?: number }) => r.user_id && (r.match_score ?? 1) > 0)
    .map((r: { user_id?: string }) => r.user_id as string);

  if (matchedUserIds.length > 0) {
    await prisma.seekerProfile.updateMany({
      where: { userId: { in: matchedUserIds } },
      data: { searchAppearances: { increment: 1 } },
    });
  }

  return ok(res, results);
});

router.post("/ai/generate-jd", async (req: AuthenticatedRequest, res) => {
  const result = await aiClient.generateJd({
    title: String(req.body?.title || "Software Engineer"),
    company: String(req.body?.company || ""),
    location: String(req.body?.location || "Hybrid / Remote"),
    skills: Array.isArray(req.body?.skills) ? req.body.skills : [],
    experience_min: Number(req.body?.experienceMin || 0),
  });
  return ok(res, result);
});

export default router;
