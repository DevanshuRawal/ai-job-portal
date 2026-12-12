import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app";

describe("Tech & Non-Tech Vacancies (Integration)", () => {
  it("lists at least 12 active Tech and Non-Tech job vacancies", async () => {
    const res = await request(app).get("/api/v1/jobs");
    expect(res.status).toBe(200);
    const jobs = res.body.data as Array<{ title: string }>;
    expect(jobs.length).toBeGreaterThanOrEqual(12);

    const titles = jobs.map((j) => j.title.toLowerCase()).join(" ");
    expect(titles).toContain("engineer");
    expect(titles).toContain("marketing");
    expect(titles).toContain("hr");
  });
});
