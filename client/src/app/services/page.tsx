"use client";

import Link from "next/link";

const QUICK_SERVICES = [
  {
    title: "TalentPulse Pro",
    subtitle: "Priority visibility & AI auto-apply",
    icon: "👑",
    accent: "bg-amber-50 text-amber-600 border-amber-200",
    href: "/subscriptions",
  },
  {
    title: "Build your resume",
    subtitle: "ATS resume analyzer & profile sync",
    icon: "📄",
    accent: "bg-indigo-50 text-indigo-600 border-indigo-200",
    href: "/profile",
  },
  {
    title: "Prepare for interviews",
    subtitle: "AI mock interviews & Q&A bank",
    icon: "💬",
    accent: "bg-violet-50 text-violet-600 border-violet-200",
    href: "/campus",
  },
  {
    title: "Become a coding expert",
    subtitle: "Timed 45-min proctored coding tests",
    icon: "💻",
    accent: "bg-rose-50 text-rose-600 border-rose-200",
    href: "/campus/exam",
  },
];

const AI_CAREER_TOOLS = [
  { label: "Resume Score Checker & ATS Audit", href: "/resume", tag: "Free" },
  { label: "AI Resume Maker & Auto-Apply", href: "/profile", tag: "Popular" },
  { label: "AI Mock Interview & Aptitude", href: "/campus", tag: "AI" },
  { label: "Live Proctored Coding Exam", href: "/campus/exam", tag: "New" },
  { label: "Smart Job Alerts & Subscriptions", href: "/job-alerts", tag: "Free" },
  { label: "Top Companies Hiring Directory", href: "/companies", tag: "500+" },
];

const COMPANY_BUCKETS = [
  { sector: "MNCs", count: "2.6K+ are actively hiring", badges: ["TC", "IN", "WI", "AC"] },
  { sector: "Internet", count: "237 are actively hiring", badges: ["FK", "SW", "ZM", "ME"] },
  { sector: "Unicorns", count: "97 are actively hiring", badges: ["RP", "PP", "CR", "GR"] },
];

export default function ServicesPage() {
  return (
    <div className="space-y-8 pb-10">
      {/* Header + Breadcrumb */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            <Link href="/" className="hover:underline">
              Home
            </Link>{" "}
            &rsaquo; Services &amp; AI Career Suite
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            AI Career Services &amp; Pro Tools
          </h1>
          <p className="text-sm text-slate-500">
            Accelerate your job search with ATS resume tools, AI mock interviews, coding prep, and Pro plans.
          </p>
        </div>

        <Link
          href="/subscriptions"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-700"
        >
          <span>✨ Explore Pro Plans</span>
        </Link>
      </div>

      {/* 4 Quick Service Cards (Naukri 360 style) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_SERVICES.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs transition hover:border-indigo-300 hover:shadow-md"
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full border text-xl ${item.accent}`}
            >
              {item.icon}
            </span>
            <h2 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h2>
            <p className="mt-1 text-xs text-slate-500">{item.subtitle}</p>
          </Link>
        ))}
      </div>

      {/* Banner 1: Build a professional resume */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-amber-200 bg-white text-3xl shadow-xs">
            📝
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Build a professional resume in minutes!
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Upload your PDF resume for instant ATS scoring and auto-fill your profile for one-click apply.
            </p>
          </div>
        </div>
        <Link
          href="/profile"
          className="shrink-0 rounded-full bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-700"
        >
          Create resume
        </Link>
      </section>

      {/* Banner 2: Increase your chances in interviews with AI */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-indigo-200 bg-white text-3xl shadow-xs">
            🤖
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Increase your chances in interviews with AI
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Access AI-powered mock interviews, role-wise question banks, and timed coding challenges.
            </p>
          </div>
        </div>
        <Link
          href="/campus"
          className="shrink-0 rounded-full bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-700"
        >
          Start preparing
        </Link>
      </section>

      {/* AI Career Tools + Promotional Offer Grid */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
          <h2 className="text-base font-bold text-slate-900">All AI Career Tools &amp; Free Resources</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {AI_CAREER_TOOLS.map((tool) => (
              <Link
                key={tool.label}
                href={tool.href}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800 transition hover:border-indigo-300 hover:bg-white"
              >
                <span>{tool.label}</span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-600">
                  {tool.tag}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-rose-200 bg-rose-50/60 p-6 shadow-xs lg:col-span-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Promotional Offer
            </span>
            <h3 className="mt-3 text-lg font-bold text-slate-900">
              PROSALE: Flat 25% Off on TalentPulse Pro
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Get priority recruiter visibility, unlimited ATS audits, and AI interview feedback. Limited period offer.
            </p>
          </div>
          <Link
            href="/subscriptions"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
          >
            Claim Offer &rarr;
          </Link>
        </div>
      </section>

      {/* Top Companies Hiring Now Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Top companies hiring now</h2>
          <Link href="/companies" className="text-xs font-bold text-indigo-600 hover:underline">
            View all companies &rarr;
          </Link>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {COMPANY_BUCKETS.map((bucket) => (
            <Link
              key={bucket.sector}
              href="/companies"
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-indigo-300 hover:bg-white"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">{bucket.sector} &rsaquo;</span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">{bucket.count}</p>
              <div className="mt-3 flex items-center gap-2">
                {bucket.badges.map((b) => (
                  <span
                    key={b}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[10px] font-bold text-slate-700"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
