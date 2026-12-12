"use client";

import Link from "next/link";
import { portalReference } from "@/data/portalReference";
import { useAuthStore } from "@/store/authStore";

export function Footer() {
  const { user } = useAuthStore();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-xs text-slate-600 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              TP
            </span>
            <span className="text-sm font-bold text-slate-900">TalentPulse AI</span>
          </div>
          <p className="text-slate-500">
            AI-Powered Job Portal for Job Seekers, Recruiters, and Admins.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-medium text-slate-500">
            {portalReference.footer.socialPlatforms.map((s) => (
              <span key={s} className="rounded bg-slate-100 px-2 py-0.5">{s}</span>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="font-bold text-slate-900">Explore &amp; Help</p>
          <Link href="/jobs" className="block hover:text-indigo-600">Browse All Jobs</Link>
          <Link href="/companies" className="block hover:text-indigo-600">Top Companies Hiring</Link>
          <Link href="/campus" className="block hover:text-indigo-600">Campus &amp; Freshers Hub</Link>
          <Link href="/register" className="block hover:text-indigo-600">Employer Home</Link>
          <Link href="/legal/fraud-alert" className="block hover:text-indigo-600">Help &amp; Safety Center</Link>
        </div>

        <div className="space-y-1.5">
          <p className="font-bold text-slate-900">AI Tools &amp; Portals</p>
          <Link href="/applications" className="block hover:text-indigo-600">
            Applications &amp; ATS Analyzer
          </Link>
          <Link href="/job-alerts" className="block hover:text-indigo-600">
            Job Alerts
          </Link>
          <Link href="/subscriptions" className="block hover:text-indigo-600">
            Premium Subscriptions
          </Link>
          {(user?.role === "RECRUITER" || user?.role === "ADMIN") && (
            <Link href="/recruiter/jobs/new" className="block hover:text-indigo-600">
              Recruiter AI JD Generator
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link href="/admin/qa-reports" className="block hover:text-indigo-600">
              Admin AI Eval &amp; QA Reports
            </Link>
          )}
          {!user && (
            <Link href="/login" className="block font-medium text-indigo-600 hover:underline">
              Recruiter &amp; Admin Login &rarr;
            </Link>
          )}
        </div>

        <div className="space-y-1.5">
          <p className="font-bold text-slate-900">Legal &amp; Governance</p>
          <Link href="/legal/privacy-policy" className="block hover:text-indigo-600">
            Privacy policy
          </Link>
          <Link href="/legal/terms-and-conditions" className="block hover:text-indigo-600">
            Terms &amp; conditions
          </Link>
          <Link href="/legal/fraud-alert" className="block hover:text-indigo-600">
            Fraud alert
          </Link>
          <p className="pt-2 text-slate-400">© 2026 TalentPulse AI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
