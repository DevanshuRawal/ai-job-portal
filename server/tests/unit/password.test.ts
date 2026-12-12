import { describe, expect, it } from "vitest";
import { comparePassword, hashPassword } from "../../src/utils/password";

describe("Password utilities (Unit)", () => {
  it("hashes and verifies matching password", async () => {
    const hash = await hashPassword("secret123");
    expect(hash).not.toBe("secret123");
    expect(await comparePassword("secret123", hash)).toBe(true);
  });

  it("rejects non-matching password", async () => {
    const hash = await hashPassword("secret123");
    expect(await comparePassword("wrongpass", hash)).toBe(false);
  });
});
