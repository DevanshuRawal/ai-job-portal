"use client";

import Link from "next/link";
import { RoleGuard } from "@/components/auth/RoleGuard";

export default function RecruiterLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowed={["RECRUITER", "ADMIN"]}>
      <div className="grid gap-6 md:grid-cols-4">
        <aside className="space-y-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:col-span-1">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Recruiter
          </p>
          {[
            ["Dashboard & Jobs", "/recruiter/dashboard"],
            ["Company Profile", "/recruiter/company"],
            ["Post New Job", "/recruiter/jobs/new"],
            ["Semantic Talent Search", "/recruiter/talent-search"],
          ].map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {label}
            </Link>
          ))}
        </aside>
        <section className="md:col-span-3">{children}</section>
      </div>
    </RoleGuard>
  );
}
