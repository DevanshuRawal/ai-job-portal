import { prisma } from "../config/db";
import { aiClient } from "../integrations/aiClient";

export async function processResumeJob(userId: string, resumeText: string) {
  const [parsed, ats] = await Promise.all([
    aiClient.parseResume(resumeText),
    aiClient.atsScore(resumeText),
  ]);

  return prisma.seekerProfile.upsert({
    where: { userId },
    create: {
      userId,
      resumeText,
      skills: JSON.stringify(parsed.skills),
      experienceYears: parsed.experience_years,
      parsedResume: JSON.stringify(parsed),
      atsScore: ats.ats_score,
      atsFeedback: JSON.stringify(ats),
      resumeEmbedding: JSON.stringify(parsed.embedding),
    },
    update: {
      resumeText,
      skills: parsed.skills.length ? JSON.stringify(parsed.skills) : undefined,
      experienceYears: parsed.experience_years || undefined,
      parsedResume: JSON.stringify(parsed),
      atsScore: ats.ats_score,
      atsFeedback: JSON.stringify(ats),
      resumeEmbedding: JSON.stringify(parsed.embedding),
    },
  });
}
