"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RoleGuard } from "@/components/auth/RoleGuard";

export default function SeekerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { label: "Profile, Applications & ATS", href: "/profile" },
    { label: "Saved Jobs", href: "/saved" },
  ];

  return (
    <RoleGuard allowed={["SEEKER", "ADMIN"]}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Job Seeker Workspace
          </span>
          <div className="flex flex-wrap gap-2">
            {links.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
        <section>{children}</section>
      </div>
    </RoleGuard>
  );
}
