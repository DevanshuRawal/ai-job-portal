import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app";

describe("POST /api/v1/seeker/profile/photo (Integration)", () => {
  it("uploads a valid PNG profile photo and exposes avatarUrl in profile and recruiter dossier", async () => {
    const seekerLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "candidate@jobportal.dev", password: "password123" });
    const seekerToken = seekerLogin.body.data.accessToken;
    const seekerId = seekerLogin.body.data.user.id;

    // 1x1 transparent PNG bytes
    const pngBytes = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64"
    );

    const uploadRes = await request(app)
      .post("/api/v1/seeker/profile/photo")
      .set("Authorization", `Bearer ${seekerToken}`)
      .attach("photo", pngBytes, { filename: "avatar.png", contentType: "image/png" });

    expect(uploadRes.status).toBe(200);
    expect(uploadRes.body.data.avatarUrl).toMatch(/^\/uploads\/avatars\//);

    const badRes = await request(app)
      .post("/api/v1/seeker/profile/photo")
      .set("Authorization", `Bearer ${seekerToken}`)
      .attach("photo", Buffer.from("not-an-image"), { filename: "bad.txt", contentType: "text/plain" });
    expect(badRes.status).toBe(400);

    const recruiterLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "recruiter@jobportal.dev", password: "password123" });

    const dossierRes = await request(app)
      .get(`/api/v1/recruiter/candidates/${seekerId}`)
      .set("Authorization", `Bearer ${recruiterLogin.body.data.accessToken}`);
    expect(dossierRes.status).toBe(200);
    expect(dossierRes.body.data.identity.avatarUrl).toMatch(/^\/uploads\/avatars\//);
  });
});
