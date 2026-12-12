"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";

const PORTAL_BENEFITS = [
  "One click apply using TalentPulse profile.",
  "Get relevant job recommendations.",
  "Showcase profile to top companies and consultants.",
  "Know application status on applied jobs.",
];

export default function LoginPage() {
  const [mode, setMode] = useState<"password" | "email-only">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHint, setShowForgotHint] = useState(false);
  const [role, setRole] = useState<"SEEKER" | "RECRUITER">("SEEKER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data =
        mode === "email-only"
          ? await authService.emailLogin(email, role)
          : await authService.login(email, password);

      setAuth(data.user, data.accessToken);
      if (data.user.role === "RECRUITER") {
        router.push("/recruiter/dashboard");
      } else if (data.user.role === "ADMIN") {
        router.push("/admin/dashboard");
      } else {
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Invalid login credentials";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl py-8 md:py-12">
      <div className="relative flex flex-col items-center md:flex-row md:items-center">
        {/* Left Benefits Card (inset behind right card like Naukri) */}
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm md:w-[54%] md:py-10 md:pr-14">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            New to TalentPulse AI?
          </h1>

          <ul className="mt-5 space-y-3.5">
            {PORTAL_BENEFITS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600">
                <span className="mt-0.5 text-xs font-bold text-indigo-600">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-md border border-indigo-600 px-6 py-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
            >
              Register for Free
            </Link>
            <Link
              href="/register?role=RECRUITER"
              className="inline-flex items-center justify-center rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              For Employers
            </Link>
          </div>

          {/* Subtle Decorative Footer Graphic */}
          <div className="mt-8 flex items-center justify-end gap-2 opacity-80">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">
                ✓
              </span>
              <span>Verified AI Job Matching</span>
            </div>
          </div>
        </div>

        {/* Right Overlapping Elevated Login Card */}
        <div className="z-10 mt-6 w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-xl md:-ml-8 md:mt-0 md:w-[50%] md:py-11">
          <h2 className="text-xl font-bold text-slate-900">Login</h2>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Email ID / Username
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Email ID / Username"
                required
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {mode === "password" ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Password"
                    required
                    className="w-full rounded-md border border-slate-300 py-2.5 pl-3.5 pr-14 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowForgotHint((prev) => !prev)}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                {showForgotHint && (
                  <p className="mt-2 rounded-md border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
                    You can also sign in without a password using{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("email-only");
                        setShowForgotHint(false);
                      }}
                      className="font-semibold underline"
                    >
                      Direct Email ID
                    </button>
                    .
                  </p>
                )}
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Login As
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(["SEEKER", "RECRUITER"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`rounded-md border px-3 py-2 text-xs font-semibold transition ${
                        role === r
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {r === "SEEKER" ? "Job Seeker" : "Recruiter"}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Instant login with your email — creates your account automatically if new.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          {/* Divider + Direct Email ID Pill (Naukri-style "Or") */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-400">Or</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={() => {
              setMode(mode === "password" ? "email-only" : "password");
              setError("");
              setShowForgotHint(false);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-slate-300 bg-white py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <span>✉️</span>
            <span>
              {mode === "password"
                ? "Sign in with Direct Email ID"
                : "Sign in with Email & Password"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
