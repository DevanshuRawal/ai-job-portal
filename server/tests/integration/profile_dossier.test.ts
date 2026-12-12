import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app";

describe("Expanded Seeker Profile & Recruiter Dossier (Integration)", () => {
  it("saves structured seeker profile and exposes full dossier to recruiter", async () => {
    const seekerLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "candidate@jobportal.dev", password: "password123" });
    const seekerToken = seekerLogin.body.data.accessToken;
    const seekerId = seekerLogin.body.data.user.id;

    const updateRes = await request(app)
      .put("/api/v1/seeker/profile")
      .set("Authorization", `Bearer ${seekerToken}`)
      .send({
        degreeTitle: "B.Tech Computer Science",
        college: "IIIT Hyderabad",
        phone: "+91-9876543210",
        preferredJobType: "Jobs, Internships",
        availability: "15 Days or less",
        preferredLocations: ["Bengaluru", "Remote"],
        education: [
          { level: "Graduation", title: "B.Tech CSE", instituteOrBoard: "IIIT Hyderabad", year: "2024", score: "8.9 CGPA" },
          { level: "Class XII", title: "CBSE", instituteOrBoard: "CBSE", year: "2020", score: "94%" },
        ],
        languages: [{ name: "English", proficiency: "Can speak, read and write" }],
        projects: [
          {
            title: "TalentPulse AI",
            techStack: "Next.js, Node.js, FastAPI",
            duration: "2 mos",
            description: "AI job matching platform",
            link: "https://github.com/example/talentpulse",
          },
        ],
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.completeness).toBeGreaterThan(50);

    const recruiterLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "recruiter@jobportal.dev", password: "password123" });
    const recruiterToken = recruiterLogin.body.data.accessToken;

    const dossierRes = await request(app)
      .get(`/api/v1/recruiter/candidates/${seekerId}`)
      .set("Authorization", `Bearer ${recruiterToken}`);

    expect(dossierRes.status).toBe(200);
    expect(dossierRes.body.data.identity.college).toBe("IIIT Hyderabad");
    expect(dossierRes.body.data.education).toHaveLength(2);
    expect(dossierRes.body.data.projects).toHaveLength(1);
    expect(dossierRes.body.data.preferences.availability).toBe("15 Days or less");
  });
});
