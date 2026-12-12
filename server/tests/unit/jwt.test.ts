import { describe, expect, it } from "vitest";
import {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from "../../src/utils/jwt";

describe("JWT utilities (Unit)", () => {
  const payload = {
    userId: "user-123",
    email: "test@jobportal.dev",
    role: "SEEKER" as const,
  };

  it("signs and verifies an access token", () => {
    const token = signAccessToken(payload);
    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe("user-123");
    expect(decoded.email).toBe("test@jobportal.dev");
    expect(decoded.role).toBe("SEEKER");
  });

  it("signs and verifies a refresh token", () => {
    const refresh = signRefreshToken(payload);
    const decoded = verifyRefreshToken(refresh);
    expect(decoded.userId).toBe("user-123");
    expect(decoded.role).toBe("SEEKER");
  });

  it("throws on invalid token", () => {
    expect(() => verifyAccessToken("invalid.jwt.token")).toThrow();
  });
});
