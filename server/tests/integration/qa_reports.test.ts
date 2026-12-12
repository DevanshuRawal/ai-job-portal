import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app";

describe("GET /api/v1/admin/qa-reports (Integration)", () => {
  it("requires ADMIN role and returns 5 evaluation reports + feedback loop metrics", async () => {
    const unauth = await request(app).get("/api/v1/admin/qa-reports");
    expect(unauth.status).toBe(401);

    const seekerLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "candidate@jobportal.dev", password: "password123" });
    const seekerRes = await request(app)
      .get("/api/v1/admin/qa-reports")
      .set("Authorization", `Bearer ${seekerLogin.body.data.accessToken}`);
    expect(seekerRes.status).toBe(403);

    const adminLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "admin@jobportal.dev", password: "password123" });
    const adminRes = await request(app)
      .get("/api/v1/admin/qa-reports")
      .set("Authorization", `Bearer ${adminLogin.body.data.accessToken}`);

    expect(adminRes.status).toBe(200);
    expect(adminRes.body.data.reports).toHaveLength(5);
    expect(adminRes.body.data.feedbackLoop).toBeDefined();
  });
});
