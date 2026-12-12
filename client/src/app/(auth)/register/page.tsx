"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";

const REGISTER_BENEFITS = [
  "Build your profile and let recruiters find you",
  "Get job postings delivered right to your email",
  "Find a job and grow your career with AI matching",
];

function RegisterFormContent() {
  const searchParams = useSearchParams();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mobile, setMobile] = useState("");
  const [workStatus, setWorkStatus] = useState<"EXPERIENCED" | "FRESHER">("FRESHER");
  const [updatesOptIn, setUpdatesOptIn] = useState(true);
  const [role, setRole] = useState<"SEEKER" | "RECRUITER">("SEEKER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const router = useRouter();

  useEffect(() => {
    const r = searchParams.get("role");
    if (r === "RECRUITER" || r === "SEEKER") {
      setRole(r);
    }
  }, [searchParams]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await authService.register(fullName, email, password, role);
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "ai_job_portal_register_meta",
          JSON.stringify({
            mobile: mobile ? `+91${mobile}` : "",
            workStatus,
            updatesOptIn,
          })
        );
        if (role === "SEEKER") {
          localStorage.setItem("ai_job_portal_onboarding_pending", "true");
        }
      }
      setAuth(data.user, data.accessToken);
      router.push(role === "RECRUITER" ? "/recruiter/dashboard" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl py-6 md:py-10">
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left Benefits Card (Naukri-style) */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:sticky lg:top-24 lg:col-span-4">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-50 text-4xl">
            🧑‍💻
          </div>
          <h2 className="mt-5 text-center text-base font-bold text-slate-900">
            On registering, you can
          </h2>
          <ul className="mt-4 space-y-3.5">
            {REGISTER_BENEFITS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-center">
            <p className="text-xs text-slate-600">
              Already Registered?{" "}
              <Link href="/login" className="font-bold text-indigo-600 hover:underline">
                Login here
              </Link>
            </p>
          </div>
        </aside>

        {/* Right Registration Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Create your TalentPulse AI profile
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Search &amp; apply to 500+ companies across India
              </p>
            </div>
            <p className="text-xs text-slate-500">
              Already Registered?{" "}
              <Link href="/login" className="font-semibold text-indigo-600 hover:underline">
                Login here
              </Link>
            </p>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="mt-6 grid gap-6 md:grid-cols-12">
            <form onSubmit={onSubmit} className="space-y-4 md:col-span-9">
              {/* Account Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Register As <span className="text-rose-500">*</span>
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(["SEEKER", "RECRUITER"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition ${
                        role === r
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {r === "SEEKER" ? "Job Seeker" : "Recruiter / Employer"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="What is your name?"
                  required
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {/* Email ID */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email ID <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Tell us your Email ID"
                  required
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  We&apos;ll send relevant jobs and updates to this email
                </p>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? "text" : "password"}
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="(Minimum 6 characters)"
                    required
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-3.5 pr-16 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  This helps your account stay protected
                </p>
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Mobile number <span className="text-rose-500">*</span>
                </label>
                <div className="mt-1.5 flex overflow-hidden rounded-xl border border-slate-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                  <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-600">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter your mobile number"
                    required
                    className="w-full px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Recruiters will contact you on this number
                </p>
              </div>

              {/* Work Status (for Job Seekers) */}
              {role === "SEEKER" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Work status <span className="text-rose-500">*</span>
                  </label>
                  <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setWorkStatus("EXPERIENCED")}
                      className={`flex items-start justify-between gap-2 rounded-xl border p-3.5 text-left transition ${
                        workStatus === "EXPERIENCED"
                          ? "border-indigo-600 bg-indigo-50/70"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900">I&apos;m experienced</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                          I have work experience (excluding internships)
                        </p>
                      </div>
                      <span className="text-lg">💼</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setWorkStatus("FRESHER")}
                      className={`flex items-start justify-between gap-2 rounded-xl border p-3.5 text-left transition ${
                        workStatus === "FRESHER"
                          ? "border-indigo-600 bg-indigo-50/70"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900">I&apos;m a fresher</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                          I am a student / Haven&apos;t worked after graduation
                        </p>
                      </div>
                      <span className="text-lg">🎓</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Updates Checkbox */}
              <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={updatesOptIn}
                  onChange={(e) => setUpdatesOptIn(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Send me important updates &amp; promotions via SMS, email, and WhatsApp</span>
              </label>

              <p className="text-[11px] text-slate-500">
                By clicking Register, you agree to the{" "}
                <Link href="/legal/terms-and-conditions" className="font-semibold text-indigo-600 hover:underline">
                  Terms and Conditions
                </Link>{" "}
                &amp;{" "}
                <Link href="/legal/privacy-policy" className="font-semibold text-indigo-600 hover:underline">
                  Privacy Policy
                </Link>{" "}
                of TalentPulse AI.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="rounded-full bg-indigo-600 px-8 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Register now"}
              </button>
            </form>

            {/* Right Quick Direct Email Option */}
            <div className="flex flex-col items-center justify-start border-t border-slate-100 pt-5 md:col-span-3 md:border-l md:border-t-0 md:pl-5 md:pt-10">
              <span className="text-xs font-medium text-slate-400">Or</span>
              <p className="mt-2 text-center text-xs font-semibold text-slate-700">
                Instant Sign In
              </p>
              <Link
                href="/login"
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-indigo-200 bg-white px-4 py-2 text-xs font-bold text-indigo-600 shadow-xs transition hover:bg-indigo-50"
              >
                <span>✉️ Direct Email ID</span>
              </Link>
              <p className="mt-2 text-center text-[11px] text-slate-400">
                No password needed
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-10 text-center text-sm text-slate-500">Loading registration...</div>}>
      <RegisterFormContent />
    </Suspense>
  );
}
