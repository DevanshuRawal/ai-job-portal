import { describe, it, expect, vi, afterEach } from "vitest";
import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  verifySessionToken,
} from "../../src/utils/authSecurity";
import { sendApplicationStatusEmail } from "../../src/utils/email";

describe("authSecurity (scrypt + HMAC session token)", () => {
  it("hashes and verifies a valid password", () => {
    const hash = hashPassword("SuperSecret123!");
    expect(hash).toContain(":");
    expect(verifyPassword("SuperSecret123!", hash)).toBe(true);
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
    expect(verifyPassword("SuperSecret123!", "malformed")).toBe(false);
  });

  it("creates and verifies a signed session token", () => {
    const token = createSessionToken({ userId: "u-1", role: "SEEKER" });
    expect(token).toContain(".");
    const decoded = verifySessionToken<{ userId: string; role: string }>(token);
    expect(decoded).toEqual({ userId: "u-1", role: "SEEKER" });
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });
});

describe("sendApplicationStatusEmail", () => {
  afterEach(() => {
    delete process.env.RESEND_API_KEY;
    vi.restoreAllMocks();
  });

  it("returns sent=false when recipient email is missing", async () => {
    const res = await sendApplicationStatusEmail({
      to: "",
      candidateName: "Aarav",
      jobTitle: "Full Stack Developer",
      company: "TechCorp",
      status: "SHORTLISTED",
    });
    expect(res).toEqual({ sent: false, reason: "Missing recipient email" });
  });

  it("uses console-fallback when RESEND_API_KEY is not configured", async () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    const res = await sendApplicationStatusEmail({
      to: "candidate@jobportal.dev",
      candidateName: "Aarav",
      jobTitle: "Full Stack Developer",
      company: "TechCorp",
      status: "INTERVIEW",
    });
    expect(res).toEqual({ sent: true, provider: "console-fallback" });
    expect(spy).toHaveBeenCalledOnce();
  });

  it("calls Resend API when RESEND_API_KEY is set", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const res = await sendApplicationStatusEmail({
      to: "candidate@jobportal.dev",
      candidateName: "Aarav",
      jobTitle: "Full Stack Developer",
      company: "TechCorp",
      status: "SHORTLISTED",
    });

    expect(res).toEqual({ sent: true, provider: "resend" });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({ method: "POST" })
    );
  });
});
