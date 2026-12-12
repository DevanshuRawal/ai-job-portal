import { describe, expect, it } from "vitest";
import {
  buildRecruiterCandidateDossier,
  calculateProfileCompleteness,
} from "../../src/modules/seeker/profileCompleteness.service";

describe("calculateProfileCompleteness (Unit)", () => {
  it("increases completeness accurately as sections are added and caps at 100%", () => {
    const partial = calculateProfileCompleteness({
      fullName: "Aarav Mehta",
      degreeTitle: "B.Tech CSE",
      phone: "9876543210",
      email: "aarav@example.com",
      skills: ["Java", "React"],
      education: [{ level: "Graduation", title: "B.Tech", instituteOrBoard: "NIT", year: "2024", score: "8.5 CGPA" }],
      preferredJobType: "Jobs",
      languages: [{ name: "English", proficiency: "Fluent" }],
      bio: "Full stack engineer",
      resumeUrl: "https://resume.example.com/aarav.pdf",
      internships: [],
      projects: [],
      accomplishments: [],
      competitiveExams: [],
      employment: [],
    });

    expect(partial.completeness).toBeLessThan(100);
    expect(partial.missingBoosters.some((b) => b.id === "projects")).toBe(true);

    const full = calculateProfileCompleteness({
      fullName: "Aarav Mehta",
      degreeTitle: "B.Tech CSE",
      phone: "9876543210",
      email: "aarav@example.com",
      skills: ["Java", "React"],
      education: [{ level: "Graduation", title: "B.Tech", instituteOrBoard: "NIT", year: "2024", score: "8.5 CGPA" }],
      preferredJobType: "Jobs",
      languages: [{ name: "English", proficiency: "Fluent" }],
      bio: "Full stack engineer",
      resumeUrl: "https://resume.example.com/aarav.pdf",
      internships: [{ role: "SDE Intern", organization: "FinTech", duration: "3 mos", description: "APIs" }],
      projects: [{ title: "AI Portal", techStack: "Next.js", duration: "2 mos", description: "Built app", link: "" }],
      accomplishments: ["Winner HackIndia 2025"],
      competitiveExams: ["GATE CS 2025"],
      employment: [{ role: "Backend Dev", company: "Acme", duration: "1 yr", description: "Node.js" }],
    });

    expect(full.completeness).toBe(100);
    expect(full.missingBoosters).toHaveLength(0);
  });
});

describe("buildRecruiterCandidateDossier (Unit)", () => {
  it("returns complete candidate dossier sections and match breakdown without missing fields", () => {
    const dossier = buildRecruiterCandidateDossier(
      {
        userId: "u-1",
        fullName: "Aarav Mehta",
        email: "aarav@example.com",
        phone: "+91-9876543210",
        phoneVerified: true,
        emailVerified: true,
        degreeTitle: "B.Tech Computer Science",
        college: "NIT Jaipur",
        location: "Bengaluru",
        skills: ["Node.js", "TypeScript", "PostgreSQL"],
        education: [{ level: "Graduation", title: "B.Tech", instituteOrBoard: "NIT Jaipur", year: "2024", score: "8.7" }],
        projects: [{ title: "AI Job Portal", techStack: "Next.js, Node.js", duration: "3 mos", description: "Semantic matching", link: "https://github.com/example" }],
        internships: [],
        languages: [{ name: "English", proficiency: "Can speak, read and write" }],
        preferredJobType: "Jobs",
        availability: "15 Days or less",
        preferredLocations: ["Bengaluru", "Remote"],
        bio: "Backend engineer",
        resumeUrl: "https://example.com/resume.pdf",
      },
      {
        matchScore: 88,
        matchedSkills: ["Node.js", "TypeScript"],
        missingSkills: ["Docker"],
        aiSummary: "Strong match",
      }
    );

    expect(dossier.identity.fullName).toBe("Aarav Mehta");
    expect(dossier.identity.phoneVerified).toBe(true);
    expect(dossier.education).toHaveLength(1);
    expect(dossier.projects).toHaveLength(1);
    expect(dossier.languages).toHaveLength(1);
    expect(dossier.preferences.availability).toBe("15 Days or less");
    expect(dossier.match.matchScore).toBe(88);
  });
});
