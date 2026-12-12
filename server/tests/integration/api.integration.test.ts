import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app";

describe("Server REST API (Integration)", () => {
  it("GET /health returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("enforces auth and RBAC on protected routes", async () => {
    const noAuth = await request(app).get("/api/v1/seeker/profile");
    expect(noAuth.status).toBe(401);

    const recruiterLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "recruiter@jobportal.dev", password: "password123" });
    expect(recruiterLogin.status).toBe(200);
    const recruiterToken = recruiterLogin.body.data.accessToken;

    const forbiddenAdmin = await request(app)
      .get("/api/v1/admin/overview")
      .set("Authorization", `Bearer ${recruiterToken}`);
    expect(forbiddenAdmin.status).toBe(403);
  });

  it("supports seeker login, recommended jobs, and admin overview", async () => {
    const seekerLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "candidate@jobportal.dev", password: "password123" });
    expect(seekerLogin.status).toBe(200);
    const seekerToken = seekerLogin.body.data.accessToken;

    const recJobs = await request(app)
      .get("/api/v1/jobs/recommended")
      .set("Authorization", `Bearer ${seekerToken}`);
    expect(recJobs.status).toBe(200);
    expect(Array.isArray(recJobs.body.data)).toBe(true);
    expect(recJobs.body.data.length).toBeGreaterThan(0);

    const adminLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "admin@jobportal.dev", password: "password123" });
    expect(adminLogin.status).toBe(200);

    const overview = await request(app)
      .get("/api/v1/admin/overview")
      .set("Authorization", `Bearer ${adminLogin.body.data.accessToken}`);
    expect(overview.status).toBe(200);
    expect(overview.body.data.totalJobs).toBeGreaterThan(0);
  });
});
