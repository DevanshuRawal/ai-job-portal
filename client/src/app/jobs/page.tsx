"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { jobService } from "@/services/jobService";
import { Job } from "@/types/job";
import { JobCard } from "@/components/jobs/JobCard";

const TECH_KEYWORDS = [
  "engineer",
  "developer",
  "devops",
  "sdet",
  "data",
  "ai",
  "ml",
  "full stack",
  "backend",
  "frontend",
  "cloud",
];

function isTechJob(job: Job) {
  const title = job.title.toLowerCase();
  return TECH_KEYWORDS.some((kw) => title.includes(kw));
}

function JobsPageContent() {
  const searchParams = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [minSalaryLpa, setMinSalaryLpa] = useState("");
  const [maxExperience, setMaxExperience] = useState("");
  const [category, setCategory] = useState<"all" | "tech" | "non-tech">("all");
  const [visibleCount, setVisibleCount] = useState(24);
  const [loading, setLoading] = useState(true);

  const loadJobs = useCallback(
    async (overrides?: {
      keyword?: string;
      location?: string;
      workMode?: string;
      minSalaryLpa?: string;
      maxExperience?: string;
    }) => {
      setLoading(true);
      setVisibleCount(24);
      try {
        const data = await jobService.listJobs({
          keyword: overrides?.keyword ?? keyword,
          location: overrides?.location ?? location,
          workMode: overrides?.workMode ?? workMode,
          minSalaryLpa: overrides?.minSalaryLpa ?? minSalaryLpa,
          maxExperience: overrides?.maxExperience ?? maxExperience,
        });
        setJobs(data);
      } finally {
        setLoading(false);
      }
    },
    [keyword, location, workMode, minSalaryLpa, maxExperience]
  );

  useEffect(() => {
    const k = searchParams.get("keyword") || "";
    const l = searchParams.get("location") || "";
    const wm = searchParams.get("workMode") || "";
    const exp = searchParams.get("maxExperience") || "";
    setKeyword(k);
    setLocation(l);
    setWorkMode(wm);
    setMaxExperience(exp);
    setCategory("all");
    loadJobs({ keyword: k, location: l, workMode: wm, minSalaryLpa: "", maxExperience: exp });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const onFilter = (e: React.FormEvent) => {
    e.preventDefault();
    loadJobs();
  };

  const resetFilters = () => {
    setKeyword("");
    setLocation("");
    setWorkMode("");
    setMinSalaryLpa("");
    setMaxExperience("");
    setCategory("all");
    loadJobs({ keyword: "", location: "", workMode: "", minSalaryLpa: "", maxExperience: "" });
  };

  const filteredJobs = jobs.filter((job) => {
    if (category === "tech") return isTechJob(job);
    if (category === "non-tech") return !isTechJob(job);
    return true;
  });

  const techCount = jobs.filter(isTechJob).length;
  const nonTechCount = jobs.length - techCount;

  const QUICK_CATEGORIES = [
    { label: "Remote", icon: "🏠", overrides: { workMode: "REMOTE", keyword: "" } },
    { label: "MNC", icon: "🏢", overrides: { keyword: "MNC", workMode: "" } },
    { label: "Internship", icon: "🎓", overrides: { keyword: "Intern", workMode: "" } },
    { label: "Analytics", icon: "📊", overrides: { keyword: "Analyst", workMode: "" } },
    { label: "Fresher", icon: "✨", overrides: { maxExperience: "0", keyword: "" } },
    { label: "Engineering", icon: "⚙️", overrides: { keyword: "Engineer", workMode: "" } },
    { label: "Marketing", icon: "📈", overrides: { keyword: "Marketing", workMode: "" } },
    { label: "Supply Chain", icon: "📦", overrides: { keyword: "Operations", workMode: "" } },
    { label: "Sales", icon: "💼", overrides: { keyword: "Sales", workMode: "" } },
    { label: "Fortune 500", icon: "🏆", overrides: { keyword: "Senior", workMode: "" } },
    { label: "Banking & Finance", icon: "₹", overrides: { keyword: "Finance", workMode: "" } },
  ];

  const applyQuickCategory = (overrides: { keyword?: string; workMode?: string; maxExperience?: string }) => {
    const nextKeyword = overrides.keyword ?? "";
    const nextWorkMode = overrides.workMode ?? "";
    const nextExp = overrides.maxExperience ?? "";
    setKeyword(nextKeyword);
    setWorkMode(nextWorkMode);
    setMaxExperience(nextExp);
    setCategory("all");
    loadJobs({ keyword: nextKeyword, workMode: nextWorkMode, maxExperience: nextExp });
  };

  return (
    <div className="space-y-6">
      {/* Naukri-style Top Search Pill & Quick Category Strip */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Job Vacancies ({filteredJobs.length})
            </h1>
            <p className="text-sm text-slate-500">
              Explore Tech &amp; Non-Tech openings across India with real-time AI match scores.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategory("all")}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                category === "all"
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              All ({jobs.length})
            </button>
            <button
              onClick={() => setCategory("tech")}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                category === "tech"
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              Tech ({techCount})
            </button>
            <button
              onClick={() => setCategory("non-tech")}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                category === "non-tech"
                  ? "bg-emerald-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              Non-Tech ({nonTechCount})
            </button>
            <Link
              href="/companies"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              🏢 Companies
            </Link>
            <Link
              href="/job-alerts"
              className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              🔔 Job Alerts
            </Link>
          </div>
        </div>

        {/* 3-Field Naukri Search Pill */}
        <form
          onSubmit={onFilter}
          className="mt-4 grid gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 md:grid-cols-12"
        >
          <input
            type="text"
            list="job-roles-list"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Enter skills / designations / companies"
            className="rounded-xl bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 md:col-span-5"
          />
          <select
            value={maxExperience}
            onChange={(e) => setMaxExperience(e.target.value)}
            className="rounded-xl bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 md:col-span-3"
          >
            <option value="">Select experience</option>
            <option value="0">Fresher (0 Yrs)</option>
            <option value="2">0 - 2 Years</option>
            <option value="5">0 - 5 Years</option>
            <option value="10">5 - 10+ Years</option>
          </select>
          <input
            type="text"
            list="india-cities"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Enter location"
            className="rounded-xl bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 md:col-span-2"
          />
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 md:col-span-2"
          >
            Search
          </button>
        </form>

        {/* Quick Category Icon Chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_CATEGORIES.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => applyQuickCategory(item.overrides)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
              <span className="text-slate-400">&rsaquo;</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Naukri-style Left Filters Sidebar */}
        <aside className="lg:col-span-1">
          <form
            onSubmit={onFilter}
            className="sticky top-20 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">All Filters</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Job Role</label>
              <input
                type="text"
                list="job-roles-list"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Full Stack Developer, Data Analyst, HR..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
              />
              <datalist id="job-roles-list">
                {[
                  "Full Stack Developer",
                  "Software Engineer",
                  "Java Backend Engineer",
                  "React Frontend Developer",
                  "Data Analyst",
                  "Data Scientist",
                  "DevOps Engineer",
                  "QA Automation Engineer",
                  "UI / UX Designer",
                  "Product Manager",
                  "HR Recruiter",
                  "Digital Marketing Executive",
                  "B2B Sales Executive",
                  "Banking & Finance Analyst",
                  "Supply Chain & Operations",
                  "Healthcare Analyst",
                  "Edtech Mentor",
                  "Customer Support Associate",
                  "Fresher Trainee",
                ].map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Location (Pan-India)</label>
              <input
                type="text"
                list="india-cities"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru, Jaipur, Kolkata, Indore..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
              />
              <datalist id="india-cities">
                {[
                  "Bengaluru",
                  "Delhi NCR",
                  "Mumbai",
                  "Hyderabad",
                  "Pune",
                  "Chennai",
                  "Kolkata",
                  "Ahmedabad",
                  "Jaipur",
                  "Noida",
                  "Gurugram",
                  "Chandigarh",
                  "Indore",
                  "Lucknow",
                  "Kochi",
                  "Bhubaneswar",
                  "Nagpur",
                  "Surat",
                  "Coimbatore",
                  "Vadodara",
                  "Patna",
                  "Bhopal",
                  "Remote",
                ].map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Work Mode</label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
              >
                <option value="">Any Work Mode</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Onsite">Onsite</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Min Salary (₹ Lakhs)</label>
              <select
                value={minSalaryLpa}
                onChange={(e) => setMinSalaryLpa(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
              >
                <option value="">Any Salary</option>
                <option value="6">₹6+ LPA</option>
                <option value="10">₹10+ LPA</option>
                <option value="15">₹15+ LPA</option>
                <option value="20">₹20+ LPA</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Max Experience</label>
              <select
                value={maxExperience}
                onChange={(e) => setMaxExperience(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
              >
                <option value="">Any Experience</option>
                <option value="0">Fresher (0 yr)</option>
                <option value="1">0 - 1 yr</option>
                <option value="2">0 - 2 yrs</option>
                <option value="5">0 - 5 yrs</option>
                <option value="8">0 - 8+ yrs</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Apply Filters
            </button>
          </form>
        </aside>

        {/* Job Cards Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="text-sm text-slate-500">Loading vacancies...</div>
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              No matching vacancies found.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                {filteredJobs.slice(0, visibleCount).map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
              {visibleCount < filteredJobs.length && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 24)}
                    className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    Load More (+24) · Showing {Math.min(visibleCount, filteredJobs.length)} of {filteredJobs.length}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredJobs.length)}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Show All ({filteredJobs.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-500">Loading vacancies...</div>}>
      <JobsPageContent />
    </Suspense>
  );
}
