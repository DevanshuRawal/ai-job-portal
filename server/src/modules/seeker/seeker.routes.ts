import { Router } from "express";
import fs from "fs";
import path from "path";
import multer from "multer";
import { z } from "zod";
import { prisma } from "../../config/db";
import { storageConfig } from "../../config/storage";
import { AuthenticatedRequest, verifyJWT } from "../../middlewares/auth";
import { authorizeRoles } from "../../middlewares/rbac";
import { validate } from "../../middlewares/validate";
import { resumeQueue } from "../../queues/resume.queue";
import { aiClient } from "../../integrations/aiClient";
import { fail, ok } from "../../utils/apiResponse";
import { calculateProfileCompleteness } from "./profileCompleteness.service";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});
router.use(verifyJWT, authorizeRoles("SEEKER", "ADMIN"));

const profileSchema = z.object({
  fullName: z.string().min(2).optional(),
  headline: z.string().optional(),
  bio: z.string().optional(),
  location: z.string().optional(),
  degreeTitle: z.string().optional(),
  college: z.string().optional(),
  gender: z.string().optional(),
  dob: z.string().optional(),
  phone: z.string().optional(),
  experienceYears: z.number().min(0).max(50).optional(),
  skills: z.array(z.string()).optional(),
  preferredJobType: z.string().optional(),
  availability: z.string().optional(),
  preferredLocations: z.array(z.string()).optional(),
  education: z.array(z.any()).optional(),
  languages: z.array(z.any()).optional(),
  internships: z.array(z.any()).optional(),
  projects: z.array(z.any()).optional(),
  accomplishments: z.array(z.string()).optional(),
  competitiveExams: z.array(z.string()).optional(),
  employment: z.array(z.any()).optional(),
  resumeUrl: z.string().optional(),
});

function formatProfileResponse(user: { id: string; fullName: string; email: string; role: string } | null, profile: any) {
  const skills = profile ? JSON.parse(profile.skills || "[]") : [];
  const preferredLocations = profile ? JSON.parse(profile.preferredLocations || "[]") : [];
  const education = profile ? JSON.parse(profile.education || "[]") : [];
  const languages = profile ? JSON.parse(profile.languages || "[]") : [];
  const internships = profile ? JSON.parse(profile.internships || "[]") : [];
  const projects = profile ? JSON.parse(profile.projects || "[]") : [];
  const accomplishments = profile ? JSON.parse(profile.accomplishments || "[]") : [];
  const competitiveExams = profile ? JSON.parse(profile.competitiveExams || "[]") : [];
  const employment = profile ? JSON.parse(profile.employment || "[]") : [];

  const completenessData = calculateProfileCompleteness({
    fullName: user?.fullName,
    email: user?.email,
    degreeTitle: profile?.degreeTitle,
    phone: profile?.phone,
    skills,
    education,
    preferredJobType: profile?.preferredJobType,
    languages,
    bio: profile?.bio,
    resumeUrl: profile?.resumeUrl,
    resumeText: profile?.resumeText,
    internships,
    projects,
    accomplishments,
    competitiveExams,
    employment,
  });

  return {
    user: user ? { id: user.id, fullName: user.fullName, email: user.email, role: user.role } : null,
    profile: profile
      ? {
          ...profile,
          skills,
          preferredLocations,
          education,
          languages,
          internships,
          projects,
          accomplishments,
          competitiveExams,
          employment,
          parsedResume: JSON.parse(profile.parsedResume || "{}"),
          atsFeedback: JSON.parse(profile.atsFeedback || "{}"),
        }
      : null,
    ...completenessData,
  };
}

router.get("/profile", async (req: AuthenticatedRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    include: { seekerProfile: true },
  });
  return ok(res, formatProfileResponse(user, user?.seekerProfile));
});

router.put("/profile", validate(profileSchema), async (req: AuthenticatedRequest, res) => {
  const userId = req.user!.userId;
  const body = req.body;

  if (body.fullName) {
    await prisma.user.update({ where: { id: userId }, data: { fullName: body.fullName } });
  }

  const dataToSave = {
    headline: body.headline,
    bio: body.bio,
    location: body.location,
    degreeTitle: body.degreeTitle,
    college: body.college,
    gender: body.gender,
    dob: body.dob,
    phone: body.phone,
    experienceYears: body.experienceYears,
    preferredJobType: body.preferredJobType,
    availability: body.availability,
    resumeUrl: body.resumeUrl,
    skills: body.skills ? JSON.stringify(body.skills) : undefined,
    preferredLocations: body.preferredLocations ? JSON.stringify(body.preferredLocations) : undefined,
    education: body.education ? JSON.stringify(body.education) : undefined,
    languages: body.languages ? JSON.stringify(body.languages) : undefined,
    internships: body.internships ? JSON.stringify(body.internships) : undefined,
    projects: body.projects ? JSON.stringify(body.projects) : undefined,
    accomplishments: body.accomplishments ? JSON.stringify(body.accomplishments) : undefined,
    competitiveExams: body.competitiveExams ? JSON.stringify(body.competitiveExams) : undefined,
    employment: body.employment ? JSON.stringify(body.employment) : undefined,
  };

  await prisma.seekerProfile.upsert({
    where: { userId },
    create: {
      userId,
      headline: body.headline || "",
      bio: body.bio || "",
      location: body.location || "",
      degreeTitle: body.degreeTitle || "",
      college: body.college || "",
      gender: body.gender || "",
      dob: body.dob || "",
      phone: body.phone || "",
      experienceYears: body.experienceYears ?? 0,
      preferredJobType: body.preferredJobType || "Jobs",
      availability: body.availability || "15 Days or less",
      resumeUrl: body.resumeUrl || "",
      skills: JSON.stringify(body.skills || []),
      preferredLocations: JSON.stringify(body.preferredLocations || []),
      education: JSON.stringify(body.education || []),
      languages: JSON.stringify(body.languages || []),
      internships: JSON.stringify(body.internships || []),
      projects: JSON.stringify(body.projects || []),
      accomplishments: JSON.stringify(body.accomplishments || []),
      competitiveExams: JSON.stringify(body.competitiveExams || []),
      employment: JSON.stringify(body.employment || []),
    },
    update: dataToSave,
  });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { seekerProfile: true },
  });
  return ok(res, formatProfileResponse(user, user?.seekerProfile));
});

router.post("/resume/analyze", async (req: AuthenticatedRequest, res) => {
  const text = String(req.body?.resumeText || "").trim();
  if (text.length < 30) {
    return res.status(400).json({ success: false, message: "Please provide at least 30 characters of resume text." });
  }
  const updated = await resumeQueue.enqueue(req.user!.userId, text);
  return ok(res, {
    atsScore: updated.atsScore,
    skills: JSON.parse(updated.skills || "[]"),
    parsedResume: JSON.parse(updated.parsedResume || "{}"),
    atsFeedback: JSON.parse(updated.atsFeedback || "{}"),
  });
});

router.post("/resume/upload", upload.single("file"), async (req: AuthenticatedRequest, res) => {
  if (!req.file) {
    return fail(res, "Please attach a PDF file.", 400);
  }
  try {
    const parsed = await aiClient.parseResumePdf(req.file.buffer, req.file.originalname);
    const updated = await resumeQueue.enqueue(req.user!.userId, parsed.summary || parsed.skills.join(", "));
    return ok(res, {
      atsScore: updated.atsScore,
      skills: parsed.skills.length ? parsed.skills : JSON.parse(updated.skills || "[]"),
      parsedResume: parsed,
      atsFeedback: JSON.parse(updated.atsFeedback || "{}"),
    });
  } catch (err) {
    return fail(res, err instanceof Error ? err.message : "Failed to parse PDF", 400);
  }
});

router.post("/profile/photo", upload.single("photo"), async (req: AuthenticatedRequest, res) => {
  if (!req.file) {
    return fail(res, "Please attach an image file (JPG, PNG, or WEBP).", 400);
  }
  const allowedTypes: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
  };
  const ext = allowedTypes[req.file.mimetype.toLowerCase()];
  if (!ext) {
    return fail(res, "Only JPG, PNG, and WEBP images are supported.", 400);
  }

  const avatarDir = path.join(storageConfig.uploadDir, "avatars");
  if (!fs.existsSync(avatarDir)) {
    fs.mkdirSync(avatarDir, { recursive: true });
  }
  const filename = `${req.user!.userId}-${Date.now()}${ext}`;
  fs.writeFileSync(path.join(avatarDir, filename), req.file.buffer);
  const avatarUrl = `/uploads/avatars/${filename}`;

  await prisma.seekerProfile.upsert({
    where: { userId: req.user!.userId },
    create: { userId: req.user!.userId, avatarUrl },
    update: { avatarUrl },
  });

  return ok(res, { avatarUrl });
});

router.get("/saved", async (req: AuthenticatedRequest, res) => {
  const saved = await prisma.savedJob.findMany({
    where: { userId: req.user!.userId },
    include: { job: { include: { company: true } } },
    orderBy: { createdAt: "desc" },
  });
  return ok(res, saved);
});

router.post("/saved/:jobId", async (req: AuthenticatedRequest, res) => {
  const jobId = String(req.params.jobId);
  const item = await prisma.savedJob.upsert({
    where: { userId_jobId: { userId: req.user!.userId, jobId } },
    update: {},
    create: { userId: req.user!.userId, jobId },
  });
  return ok(res, item, 201);
});

router.delete("/saved/:jobId", async (req: AuthenticatedRequest, res) => {
  const jobId = String(req.params.jobId);
  await prisma.savedJob.deleteMany({
    where: { userId: req.user!.userId, jobId },
  });
  return ok(res, { removed: true });
});

router.post("/ai/cover-letter", async (req: AuthenticatedRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    include: { seekerProfile: true },
  });
  const result = await aiClient.coverLetter({
    candidate_name: user?.fullName || "Candidate",
    candidate_skills: JSON.parse(user?.seekerProfile?.skills || "[]"),
    job_title: String(req.body?.jobTitle || "Software Engineer"),
    company: String(req.body?.company || "Company"),
    job_description: String(req.body?.jobDescription || ""),
  });
  return ok(res, result);
});

router.post("/ai/interview-prep", async (req: AuthenticatedRequest, res) => {
  const result = await aiClient.interviewPrep({
    job_title: String(req.body?.jobTitle || "Software Engineer"),
    skills: Array.isArray(req.body?.skills) ? req.body.skills : [],
  });
  return ok(res, result);
});

export default router;
