import { describe, it, expect } from "vitest";
import { resolveTheme, nextTheme } from "../../../client/src/lib/theme";

describe("Theme helper (Red & Black / Light mode)", () => {
  it("uses saved theme preference when valid", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("defaults to dark (Red & Black) when saved theme is missing or invalid", () => {
    expect(resolveTheme(null, false)).toBe("dark");
    expect(resolveTheme(undefined, false)).toBe("dark");
    expect(resolveTheme("invalid", false)).toBe("dark");
  });

  it("toggles between light and dark", () => {
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("light");
  });
});
