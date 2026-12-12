import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app";

describe("POST /api/v1/auth/email-login (Integration)", () => {
  it("logs in existing user directly by email without password", async () => {
    const res = await request(app)
      .post("/api/v1/auth/email-login")
      .send({ email: "candidate@jobportal.dev" });

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe("candidate@jobportal.dev");
    expect(res.body.data.accessToken).toBeTruthy();
  });

  it("auto-registers and logs in a new user directly by email", async () => {
    const uniqueEmail = `direct.${Date.now()}@example.com`;
    const res = await request(app)
      .post("/api/v1/auth/email-login")
      .send({ email: uniqueEmail, role: "SEEKER" });

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(uniqueEmail);
    expect(res.body.data.user.role).toBe("SEEKER");
    expect(res.body.data.accessToken).toBeTruthy();
  });

  it("rejects invalid email format", async () => {
    const res = await request(app)
      .post("/api/v1/auth/email-login")
      .send({ email: "not-an-email" });

    expect(res.status).toBe(400);
  });
});
