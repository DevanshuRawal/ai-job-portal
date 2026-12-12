"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { jobService } from "@/services/jobService";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";
import { portalReference } from "@/data/portalReference";
import { Job } from "@/types/job";
import { JobCard } from "@/components/jobs/JobCard";
import { buildFilterHref, countMatchingJobs, getMatchingCompanyNames } from "@/lib/jobCounts";

export default function HomePage() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [maxExperience, setMaxExperience] = useState("");
  const [quickEmail, setQuickEmail] = useState("");
  const [quickLoading, setQuickLoading] = useState(false);
  const [quickError, setQuickError] = useState("");
  const [resumeStatus, setResumeStatus] = useState("");
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const { user, setAuth } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    jobService
      .listJobs()
      .then((list) => {
        setAllJobs(list);
        setFeaturedJobs(list.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (keyword.trim()) qs.set("keyword", keyword.trim());
    if (location.trim()) qs.set("location", location.trim());
    if (maxExperience !== "") qs.set("maxExperience", maxExperience);
    router.push(qs.toString() ? `/jobs?${qs.toString()}` : "/jobs");
  };

  const onQuickEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEmail.trim()) return;
    setQuickError("");
    setQuickLoading(true);
    try {
      const data = await authService.emailLogin(quickEmail.trim(), "SEEKER");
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
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : "Failed to sign in with email");
      setQuickError(msg);
    } finally {
      setQuickLoading(false);
    }
  };

  const onHomeResumeUpload = async (file: File | null) => {
    if (!file) return;
    setResumeStatus("Analyzing PDF...");
    setExtractedSkills([]);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      const res = await fetch("/api/parse-resume", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
        data?: { skills?: string[]; experienceYears?: number };
      };
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Could not parse PDF");
      }
      const skills = json.data?.skills || [];
      setExtractedSkills(skills);
      setResumeStatus(`Analyzed ✓ (${skills.length} skills extracted)`);
    } catch (err) {
      setResumeStatus(err instanceof Error ? err.message : "Could not parse PDF");
    }
  };

  return (
    <div className="space-y-12 pb-6">
      {/* Hero + Quick Auth */}
      <section className="bg-grid-slate relative overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-10 sm:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className={user ? "lg:col-span-12 text-center" : "lg:col-span-8"}>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold text-indigo-700">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
              AI-Powered Job Portal · Smart Matching · ATS Resume Audit
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              {portalReference.hero.headline}
            </h1>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              {portalReference.hero.subHeadline}
            </p>

            <form
              onSubmit={onSearch}
              className={`mt-6 grid gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-md sm:grid-cols-12 ${
                user ? "mx-auto max-w-3xl" : ""
              }`}
            >
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Skills / Designations / Companies"
                className="rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:bg-slate-50 sm:col-span-5"
              />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter Location"
                className="rounded-xl border-t border-slate-100 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:bg-slate-50 sm:col-span-3 sm:border-t-0 sm:border-l"
              />
              <select
                value={maxExperience}
                onChange={(e) => setMaxExperience(e.target.value)}
                className="rounded-xl border-t border-slate-100 px-3 py-2.5 text-sm text-slate-700 outline-none focus:bg-slate-50 sm:col-span-2 sm:border-t-0 sm:border-l"
              >
                <option value="">Experience</option>
                <option value="0">Fresher</option>
                <option value="1">0-1 yr</option>
                <option value="2">0-2 yrs</option>
                <option value="5">0-5 yrs</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:col-span-2"
              >
                Search
              </button>
            </form>

            {/* AI Resume Matcher Quick Bar */}
            <div className={`mt-4 inline-flex flex-wrap items-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/80 px-4 py-2 text-xs ${user ? "justify-center" : ""}`}>
              <span className="font-semibold text-indigo-900">AI Resume Matcher:</span>
              <label className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-1 font-semibold text-white hover:bg-indigo-700">
                Upload Resume (PDF)
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => onHomeResumeUpload(e.target.files?.[0] || null)}
                />
              </label>
              <span className="text-slate-600">
                {resumeStatus || "Upload CV to get extracted skills & instant job match"}
              </span>
              {extractedSkills.length > 0 && (
                <Link
                  href={`/jobs?keyword=${encodeURIComponent(extractedSkills[0])}`}
                  className="font-semibold text-indigo-700 underline"
                >
                  Match Jobs ({extractedSkills.slice(0, 3).join(", ")}) &rarr;
                </Link>
              )}
            </div>
          </div>

          {!user && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-5 lg:col-span-4">
              <h2 className="text-sm font-bold text-slate-900">Quick Sign In with Email</h2>
              <p className="mt-1 text-xs text-slate-500">
                {portalReference.hero.registerPrompt}
              </p>
              <form onSubmit={onQuickEmailLogin} className="mt-3 space-y-2.5">
                {quickError && (
                  <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {quickError}
                  </p>
                )}
                <input
                  type="email"
                  required
                  value={quickEmail}
                  onChange={(e) => setQuickEmail(e.target.value)}
                  placeholder="Enter Email ID (e.g. you@gmail.com)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={quickLoading}
                  className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {quickLoading ? "Signing in..." : "Continue with Email"}
                </button>
              </form>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                <Link href="/login" className="font-semibold text-slate-700 hover:underline">
                  Login with Password
                </Link>
                <Link href="/register" className="font-semibold text-indigo-600 hover:underline">
                  Register Free
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Trending Today (16 Categories + Live Counts) */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Trending on Portal Today</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-4">
          {portalReference.trendingToday.map((item) => {
            const count = countMatchingJobs(allJobs, item);
            return (
              <Link
                key={item.category}
                href={buildFilterHref(item)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-2xs transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <span className="font-semibold text-slate-800">{item.category}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                  {allJobs.length > 0 ? `${count} jobs` : item.jobCount}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Top Companies Hiring Now (10 Sectors) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Top Companies Hiring Now</h2>
          <Link href="/jobs" className="text-xs font-semibold text-indigo-600 hover:underline">
            Explore all &rarr;
          </Link>
        </div>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {portalReference.topCompaniesHiringNow.map((c) => {
            const count = countMatchingJobs(allJobs, c);
            const companyNames = getMatchingCompanyNames(allJobs, c, 3);
            return (
              <Link
                key={c.sector}
                href={buildFilterHref(c)}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
              >
                <h3 className="text-sm font-bold text-slate-900">{c.sector}</h3>
                <p className="mt-1 truncate text-[11px] font-medium text-slate-600">
                  {companyNames.length > 0
                    ? companyNames.join(" · ")
                    : "FinStack Labs · CloudNova"}
                </p>
                <p className="mt-1.5 text-xs font-medium text-indigo-600">
                  {allJobs.length > 0 ? `${count} open roles` : `${c.activelyHiringCount} actively hiring`} &rarr;
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Campus / Fresh Grad Banner */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            {portalReference.campusBanner.targetAudience}
          </span>
          <h2 className="mt-2 text-lg font-bold text-slate-900">
            Campus &amp; Fresh Graduate Career Hub
          </h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {portalReference.campusBanner.highlights.map((h) => (
              <span
                key={h}
                className="rounded-md border border-indigo-200/80 bg-white px-2.5 py-0.5 text-[11px] font-medium text-indigo-800"
              >
                {h}
              </span>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link
            href="/campus"
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Explore Campus Hub
          </Link>
          <Link
            href="/campus/exam"
            className="rounded-xl border border-indigo-300 bg-white px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            45-Min Coding Exam
          </Link>
        </div>
      </section>

      {/* Jobs by Role (18 Roles + Counts) */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Discover Jobs Across Popular Roles</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {portalReference.jobsByRole.map((item) => {
            const count = countMatchingJobs(allJobs, item);
            return (
              <Link
                key={item.role}
                href={buildFilterHref(item)}
                className="rounded-xl border border-slate-200 bg-white p-3 transition hover:border-indigo-300 hover:shadow-xs"
              >
                <p className="truncate text-xs font-semibold text-slate-900">{item.role}</p>
                <p className="mt-1 text-[11px] font-medium text-slate-500">
                  {allJobs.length > 0 ? `${count} Jobs` : `${item.jobCount} Jobs`}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Live Jobs */}
      {featuredJobs.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Featured Live Tech &amp; Non-Tech Openings</h2>
            <Link href="/jobs" className="text-xs font-semibold text-indigo-600 hover:underline">
              View all jobs &rarr;
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {featuredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
