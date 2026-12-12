import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app";

describe("Security, Edge Cases, Functional & Performance (TDD)", () => {
  it("blocks tampered JWT and enforces role boundaries (Security)", async () => {
    const tampered = await request(app)
      .get("/api/v1/seeker/profile")
      .set("Authorization", "Bearer invalid.tampered.jwt");
    expect(tampered.status).toBe(401);

    const seekerLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "candidate@jobportal.dev", password: "password123" });
    const seekerToken = seekerLogin.body.data.accessToken;

    const seekerToRecruiter = await request(app)
      .post("/api/v1/recruiter/jobs")
      .set("Authorization", `Bearer ${seekerToken}`)
      .send({ title: "Hack Job", description: "Unauthorized job post" });
    expect(seekerToRecruiter.status).toBe(403);
  });

  it("handles SQLi/XSS-like search input safely without 500 error (Security + Noise)", async () => {
    const res = await request(app).get(
      "/api/v1/jobs?keyword=' OR 1=1 -- <script>alert(1)</script>"
    );
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("rejects empty or too-short resume analysis input (Boundary/Edge Case)", async () => {
    const seekerLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "candidate@jobportal.dev", password: "password123" });
    const seekerToken = seekerLogin.body.data.accessToken;

    const bad = await request(app)
      .post("/api/v1/seeker/resume/analyze")
      .set("Authorization", `Bearer ${seekerToken}`)
      .send({ resumeText: "short" });
    expect(bad.status).toBe(400);
  });

  it("meets API latency budget under 200ms for job search (Performance)", async () => {
    const start = performance.now();
    const res = await request(app).get("/api/v1/jobs");
    const durationMs = performance.now() - start;
    expect(res.status).toBe(200);
    expect(durationMs).toBeLessThan(200);
  });
});
