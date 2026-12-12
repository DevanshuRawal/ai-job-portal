"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { portalReference } from "@/data/portalReference";
import { TOP_COMPANIES } from "@/data/companiesData";
import { jobService } from "@/services/jobService";
import { Job } from "@/types/job";

interface CompanyDirectoryItem {
  name: string;
  sector: string;
  sizeLabel: string;
  headquarters: string;
  rating: string;
  reviewsCount: string;
  openJobs: number;
  highlights: string[];
  query: string;
  tagline?: string;
}

const SECTOR_MATCHERS: Array<{ sector: string; keywords: string[] }> = [
  { sector: "Unicorns", keywords: ["unicorn"] },
  { sector: "Healthcare", keywords: ["health", "pharma", "clinic", "med", "torrent"] },
  { sector: "Fintech", keywords: ["fintech", "pay", "razor", "phonepe", "cred"] },
  { sector: "Fortune 500", keywords: ["fortune", "accenture", "deloitte", "oracle", "google", "microsoft", "amazon", "ibm"] },
  { sector: "Internet", keywords: ["internet", "e-commerce", "consumer", "meesho", "nykaa", "sharechat", "flipkart", "zomato", "swiggy"] },
  { sector: "MNCs", keywords: ["mnc", "consulting", "it services", "tcs", "infosys", "wipro", "hcl", "tech mahindra", "cognizant", "capgemini", "ntt"] },
  { sector: "Banking & Finance", keywords: ["bank", "finance", "icici", "hdfc", "axis", "kotak", "zerodha", "groww", "bfsi", "empower"] },
  { sector: "Product", keywords: ["product", "saas", "cloud", "adobe", "salesforce", "zoho", "freshworks", "okta", "trellix"] },
  { sector: "Edtech", keywords: ["edtech", "academy", "learning", "upgrad", "physicswallah"] },
  { sector: "Startups", keywords: ["startup", "10-50", "early-stage"] },
];

const FEATURED_COMPANIES = [
  {
    name: "Infosys BPM",
    category: "IT Services",
    rating: "3.9",
    reviews: "13.9K+ reviews",
    tagline: "Join us to navigate your next digital enterprise career.",
    initials: "IB",
    accent: "bg-sky-600 text-white",
    query: "Infosys",
  },
  {
    name: "NTT DATA, Inc.",
    category: "IT Services",
    rating: "4.0",
    reviews: "3.9K+ reviews",
    tagline: "Make this the place where you grow with global IT teams.",
    initials: "ND",
    accent: "bg-blue-700 text-white",
    query: "Cloud",
  },
  {
    name: "HDFC & ICICI BFSI",
    category: "BFSI",
    rating: "4.1",
    reviews: "9.4K+ reviews",
    tagline: "Leading financial services, retail banking & fintech teams.",
    initials: "HF",
    accent: "bg-rose-600 text-white",
    query: "Finance",
  },
  {
    name: "CloudNova SaaS",
    category: "Product & SaaS",
    rating: "4.3",
    reviews: "1.2K+ reviews",
    tagline: "Cloud-native engineering, AI platforms & modern SaaS.",
    initials: "CN",
    accent: "bg-indigo-600 text-white",
    query: "CloudNova",
  },
  {
    name: "MedCore Health AI",
    category: "Healthcare & Pharma",
    rating: "4.3",
    reviews: "420+ reviews",
    tagline: "Transforming diagnostics & healthcare analytics across India.",
    initials: "MC",
    accent: "bg-emerald-600 text-white",
    query: "Data",
  },
];

const INTERVIEW_BY_COMPANY = [
  { name: "Flipkart", interviews: "488 Interviews", initials: "FK", color: "bg-amber-500 text-white" },
  { name: "Amazon", interviews: "1.7K+ Interviews", initials: "AZ", color: "bg-slate-900 text-white" },
  { name: "TCS", interviews: "2.5K+ Interviews", initials: "TC", color: "bg-blue-600 text-white" },
  { name: "Cognizant", interviews: "1.6K+ Interviews", initials: "CG", color: "bg-indigo-600 text-white" },
  { name: "Accenture", interviews: "2K+ Interviews", initials: "AC", color: "bg-violet-600 text-white" },
  { name: "Infosys", interviews: "2.1K+ Interviews", initials: "IN", color: "bg-cyan-600 text-white" },
];

const INTERVIEW_BY_ROLE = [
  { role: "Software Engineer", count: "7.2K+ questions", query: "Software Engineer" },
  { role: "Business Analyst", count: "2.8K+ questions", query: "Business Analyst" },
  { role: "Consultant", count: "2.4K+ questions", query: "Consultant" },
  { role: "Financial Analyst", count: "894 questions", query: "Financial Analyst" },
  { role: "Sales & Marketing", count: "991 questions", query: "Marketing" },
  { role: "Quality Engineer", count: "1.3K+ questions", query: "QA" },
];

const LOGO_COLORS = [
  "bg-indigo-600 text-white",
  "bg-rose-600 text-white",
  "bg-emerald-600 text-white",
  "bg-amber-600 text-white",
  "bg-sky-600 text-white",
  "bg-violet-600 text-white",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function getLogoColor(name: string): string {
  const sum = name.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return LOGO_COLORS[sum % LOGO_COLORS.length];
}

function inferSector(industry: string, name: string, sizeLabel: string): string {
  const hay = `${industry} ${name} ${sizeLabel}`.toLowerCase();
  for (const m of SECTOR_MATCHERS) {
    if (m.keywords.some((k) => hay.includes(k))) return m.sector;
  }
  return "Startups";
}

export default function CompaniesExplorerPage() {
  const [selectedSector, setSelectedSector] = useState("All");
  const [featuredTab, setFeaturedTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [liveJobs, setLiveJobs] = useState<Job[]>([]);
  const [visibleCount, setVisibleCount] = useState(16);

  useEffect(() => {
    jobService.listJobs().then(setLiveJobs).catch(() => {});
  }, []);

  const allCompanies: CompanyDirectoryItem[] = useMemo(() => {
    const map = new Map<string, CompanyDirectoryItem>();

    for (const c of TOP_COMPANIES) {
      map.set(c.name, {
        name: c.name,
        sector: c.sector,
        sizeLabel: c.sector === "Startups" ? "10-50" : "200-500",
        headquarters: c.headquarters,
        rating: c.rating,
        reviewsCount: c.reviewsCount,
        openJobs: c.openJobs,
        highlights: c.highlights,
        query: c.name,
      });
    }

    for (const job of liveJobs) {
      const compName = job.company?.name?.trim();
      if (!compName) continue;
      const existing = map.get(compName);
      if (existing) {
        existing.openJobs += 1;
      } else {
        const industry = job.company?.industry || "Technology";
        const sizeLabel = job.company?.sizeLabel || "50-200";
        const sector = inferSector(industry, compName, sizeLabel);
        const hash = compName.split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);
        const rating = (3.7 + (hash % 10) * 0.1).toFixed(1);
        const reviews = 80 + (hash % 900);
        map.set(compName, {
          name: compName,
          sector,
          sizeLabel,
          headquarters: job.location || "India / Remote",
          rating,
          reviewsCount: `${reviews} reviews`,
          openJobs: 1,
          highlights: [industry, `${sizeLabel} Employees`, job.jobType.replace("_", " ")],
          query: compName,
        });
      }
    }

    return Array.from(map.values());
  }, [liveJobs]);

  const bucketStats = useMemo(() => {
    return portalReference.topCompaniesHiringNow.map((bucket) => {
      const matching = allCompanies.filter((c) => c.sector === bucket.sector);
      return {
        sector: bucket.sector,
        activeCount: matching.length > 0 ? `${matching.length} actively hiring` : bucket.activelyHiringCount,
        sampleLogos: matching.slice(0, 4).map((c) => c.name),
      };
    });
  }, [allCompanies]);

  const filteredFeatured = useMemo(() => {
    if (featuredTab === "All") return FEATURED_COMPANIES;
    return FEATURED_COMPANIES.filter((c) => c.category === featuredTab);
  }, [featuredTab]);

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCompanies.filter((c) => {
      const matchesSector = selectedSector === "All" || c.sector === selectedSector;
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.headquarters.toLowerCase().includes(q) ||
        c.highlights.some((h) => h.toLowerCase().includes(q));
      return matchesSector && matchesSearch;
    });
  }, [allCompanies, selectedSector, searchQuery]);

  return (
    <div className="space-y-10 pb-8">
      {/* 1. Top Companies Hiring Now (Naukri-style Sector Buckets with Mini Logos) */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Top companies hiring now
            </h1>
            <p className="text-sm text-slate-500">
              Explore {allCompanies.length}+ MNCs, Unicorns, Product firms &amp; Startups actively hiring across India.
            </p>
          </div>
          <Link href="/jobs" className="text-xs font-semibold text-indigo-600 hover:underline">
            Browse All Jobs &rarr;
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {bucketStats.map((bucket) => {
            const isSelected = selectedSector === bucket.sector;
            return (
              <button
                key={bucket.sector}
                type="button"
                onClick={() => {
                  setSelectedSector(isSelected ? "All" : bucket.sector);
                  setVisibleCount(16);
                }}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-50/70 shadow-sm"
                    : "border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{bucket.sector}</span>
                    <span className="text-xs text-slate-400">&rsaquo;</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{bucket.activeCount}</p>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  {(bucket.sampleLogos.length > 0
                    ? bucket.sampleLogos
                    : [bucket.sector, "Tech", "Corp", "Labs"]
                  ).map((name, idx) => (
                    <span
                      key={`${bucket.sector}-${name}-${idx}`}
                      title={name}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-[10px] font-bold shadow-xs ${getLogoColor(name)}`}
                    >
                      {getInitials(name)}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Featured Companies Actively Hiring */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            Featured companies actively hiring
          </h2>
          <div className="flex flex-wrap gap-2">
            {["All", "IT Services", "BFSI", "Product & SaaS", "Healthcare & Pharma"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFeaturedTab(tab)}
                className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                  featuredTab === tab
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {filteredFeatured.map((comp) => (
            <div
              key={comp.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xs transition hover:shadow-md"
            >
              <div>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl shadow-xs">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold ${comp.accent}`}
                  >
                    {comp.initials}
                  </span>
                </div>
                <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5">
                  <h3 className="text-sm font-bold text-slate-900">{comp.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    <span className="font-bold text-amber-500">★</span> {comp.rating} | {comp.reviews}
                  </p>
                </div>
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {comp.tagline}
                </p>
              </div>

              <Link
                href={`/jobs?keyword=${encodeURIComponent(comp.query)}`}
                className="mt-4 inline-flex items-center justify-center rounded-full bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-100"
              >
                View jobs
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Sponsored & All Companies Directory */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Sponsored companies ({filteredCompanies.length})
            </h2>
            <p className="text-xs text-slate-500">
              Filter by industry, search by name, or click any company to view open roles.
            </p>
          </div>
          <div className="w-full sm:w-80">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(16);
              }}
              placeholder="Search company (e.g. TCS, Okta, Razorpay...)"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedSector("All");
              setVisibleCount(16);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedSector === "All"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            All ({allCompanies.length})
          </button>
          {portalReference.topCompaniesHiringNow.map((bucket) => (
            <button
              key={bucket.sector}
              type="button"
              onClick={() => {
                setSelectedSector(bucket.sector);
                setVisibleCount(16);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedSector === bucket.sector
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {bucket.sector}
            </button>
          ))}
        </div>

        {filteredCompanies.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No companies matched your filter.{" "}
            <button
              type="button"
              onClick={() => {
                setSelectedSector("All");
                setSearchQuery("");
              }}
              className="font-semibold text-indigo-600 underline"
            >
              Show all companies
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredCompanies.slice(0, visibleCount).map((comp) => (
                <div
                  key={comp.name}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xs transition hover:border-indigo-300 hover:shadow-md"
                >
                  <div>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 shadow-xs">
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold ${getLogoColor(comp.name)}`}
                      >
                        {getInitials(comp.name)}
                      </span>
                    </div>

                    <h3 className="mt-3 text-sm font-bold text-slate-900">{comp.name}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      <span className="font-bold text-amber-500">★</span> {comp.rating} | {comp.reviewsCount}
                    </p>

                    <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-slate-600">
                        {comp.sector}
                      </span>
                      {comp.highlights.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {comp.openJobs} Open Roles
                    </span>
                    <Link
                      href={`/jobs?keyword=${encodeURIComponent(comp.query)}`}
                      className="text-xs font-bold text-indigo-600 hover:underline"
                    >
                      View Jobs &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {visibleCount < filteredCompanies.length && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 16)}
                  className="rounded-full border border-indigo-600 bg-white px-6 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
                >
                  Load More ({Math.min(visibleCount, filteredCompanies.length)} of {filteredCompanies.length})
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredCompanies.length)}
                  className="rounded-full bg-slate-900 px-6 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                >
                  View all companies ({filteredCompanies.length})
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 4. Prepare for Your Next Interview (Naukri-style Split Section) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-3">
            <span className="inline-block w-fit rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-600">
              Interview Insights
            </span>
            <h2 className="mt-3 text-xl font-bold text-slate-900">
              Prepare for your next interview
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Explore company-specific interview rounds &amp; role-wise coding/technical question banks.
            </p>
            <Link
              href="/campus"
              className="mt-4 inline-flex w-fit items-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Start Practice Test &rarr;
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Interview questions by company</h3>
              <Link href="/jobs" className="text-xs font-semibold text-indigo-600 hover:underline">
                View all &rarr;
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {INTERVIEW_BY_COMPANY.map((item) => (
                <Link
                  key={item.name}
                  href={`/jobs?keyword=${encodeURIComponent(item.name)}`}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 transition hover:border-indigo-300"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${item.color}`}
                  >
                    {item.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-slate-500">{item.interviews}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Interview questions by role</h3>
              <Link href="/campus" className="text-xs font-semibold text-indigo-600 hover:underline">
                Practice &rarr;
              </Link>
            </div>
            <ul className="mt-4 space-y-2.5">
              {INTERVIEW_BY_ROLE.map((item) => (
                <li key={item.role}>
                  <Link
                    href={`/jobs?keyword=${encodeURIComponent(item.query)}`}
                    className="flex items-center justify-between rounded-lg px-2 py-1 text-xs transition hover:bg-white"
                  >
                    <span className="font-semibold text-slate-800">{item.role}</span>
                    <span className="text-slate-500">({item.count})</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
