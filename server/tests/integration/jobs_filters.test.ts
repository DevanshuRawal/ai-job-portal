import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app";

describe("GET /api/v1/jobs Naukri-style filters (Integration)", () => {
  it("filters jobs by workMode, minSalaryLpa, and maxExperience", async () => {
    const remoteRes = await request(app).get("/api/v1/jobs?workMode=Remote");
    expect(remoteRes.status).toBe(200);
    expect(remoteRes.body.data.length).toBeGreaterThan(0);
    for (const job of remoteRes.body.data) {
      expect(job.location.toLowerCase()).toContain("remote");
    }

    const highPayRes = await request(app).get("/api/v1/jobs?minSalaryLpa=15");
    expect(highPayRes.status).toBe(200);
    expect(highPayRes.body.data.length).toBeGreaterThan(0);
    for (const job of highPayRes.body.data) {
      expect((job.salaryMax ?? job.salaryMin ?? 0) >= 1500000).toBe(true);
    }

    const fresherRes = await request(app).get("/api/v1/jobs?maxExperience=1");
    expect(fresherRes.status).toBe(200);
    expect(fresherRes.body.data.length).toBeGreaterThan(0);
    for (const job of fresherRes.body.data) {
      expect(job.experienceMin <= 1).toBe(true);
    }
  });
});
