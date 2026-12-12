"use client";

import Link from "next/link";
import { RoleGuard } from "@/components/auth/RoleGuard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowed={["ADMIN"]}>
      <div className="grid gap-6 md:grid-cols-4">
        <aside className="space-y-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:col-span-1">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Admin
          </p>
          <Link
            href="/admin/dashboard"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Overview &amp; Moderation
          </Link>
          <Link
            href="/admin/qa-reports"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            AI Eval &amp; QA Reports
          </Link>
        </aside>
        <section className="md:col-span-3">{children}</section>
      </div>
    </RoleGuard>
  );
}
