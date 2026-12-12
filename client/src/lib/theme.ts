export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "talentpulse_theme";

export function resolveTheme(saved: string | null | undefined, _prefersDark = true): ThemeMode {
  if (saved === "light" || saved === "dark") {
    return saved;
  }
  return "dark";
}

export function nextTheme(current: ThemeMode): ThemeMode {
  return current === "dark" ? "light" : "dark";
}
