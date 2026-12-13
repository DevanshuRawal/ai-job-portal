"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { jobService } from "@/services/jobService";
import { THEME_STORAGE_KEY, ThemeMode, resolveTheme } from "@/lib/theme";

interface NavNotification {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  time: string;
  read: boolean;
}

export function Navbar() {
  const { user, hydrate, logout } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [photoPreviewOpen, setPhotoPreviewOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NavNotification[]>([]);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [profileSubtitle, setProfileSubtitle] = useState("");
  const [profileCompletion, setProfileCompletion] = useState(20);
  const [searchAppearances, setSearchAppearances] = useState(0);
  const [recruiterActions, setRecruiterActions] = useState(0);
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    hydrate();
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = resolveTheme(saved, prefersDark);
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
    document.documentElement.style.colorScheme = initial;
  }, [hydrate]);

  useEffect(() => {
    if (!user) {
      setAvatarUrl("");
      setProfileSubtitle("");
      return;
    }

    const loadProfileMeta = async () => {
      try {
        const localRaw = localStorage.getItem("ai_job_portal_candidate_profile");
        if (localRaw) {
          const parsed = JSON.parse(localRaw);
          if (parsed.course || parsed.institute) {
            setProfileSubtitle([parsed.course, parsed.institute].filter(Boolean).join(" at "));
          }
        }
      } catch {}

      if (user.role === "SEEKER") {
        try {
          const token = localStorage.getItem("ajp_token");
          if (!token) return;
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
          const res = await fetch(`${apiUrl}/seeker/profile`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok) return;
          const json = await res.json();
          const p = json?.data?.profile || json?.data || {};
          if (p.avatarUrl) setAvatarUrl(p.avatarUrl);
          if (p.degreeTitle || p.degree || p.college) {
            setProfileSubtitle([p.degreeTitle || p.degree, p.college].filter(Boolean).join(" at "));
          }
          let score = 20;
          if (p.phone) score += 15;
          if (p.skills?.length) score += 20;
          if (p.degreeTitle || p.degree) score += 15;
          if (p.resumeUrl) score += 20;
          if (p.avatarUrl) score += 10;
          setProfileCompletion(Math.min(100, score));

          // Fetch real applications to calculate HR / Recruiter actions
          const apps = await jobService.myApplications().catch(() => []);
          const hrActedCount = apps.filter((a) => a.status && a.status !== "APPLIED").length;
          setRecruiterActions(hrActedCount);
          setSearchAppearances(Number(p.searchAppearances ?? 0));
        } catch {}
      } else {
        setRecruiterActions(0);
        setSearchAppearances(0);
      }
    };

    loadProfileMeta();

    const buildNotifications = () => {
      let readIds: string[] = [];
      try {
        readIds = JSON.parse(localStorage.getItem("ai_job_portal_read_notifications") || "[]");
      } catch {}

      const items: NavNotification[] = [];
      try {
        const localRaw = localStorage.getItem("ai_job_portal_candidate_profile");
        const parsed = localRaw ? JSON.parse(localRaw) : null;
        if (parsed?.atsScore) {
          items.push({
            id: "notif-ats",
            title: `Resume ATS Score: ${parsed.atsScore}/100`,
            subtitle: "Your resume is saved for one-click auto-apply.",
            href: "/profile",
            time: "Just now",
            read: readIds.includes("notif-ats"),
          });
        } else {
          items.push({
            id: "notif-ats-missing",
            title: "Upload your PDF resume for ATS score",
            subtitle: "Unlock AI match scores across 1,200+ job vacancies.",
            href: "/profile",
            time: "Recommended",
            read: readIds.includes("notif-ats-missing"),
          });
        }
      } catch {}

      try {
        const alertsRaw = localStorage.getItem("ai_job_portal_alerts");
        const alerts = alertsRaw ? JSON.parse(alertsRaw) : [];
        if (Array.isArray(alerts) && alerts.length > 0) {
          const active = alerts.filter((a: { active?: boolean }) => a.active !== false);
          items.push({
            id: "notif-alerts",
            title: `${active.length || alerts.length} Job Alert(s) active`,
            subtitle: "New matching roles are available in Bengaluru, Pune & Remote.",
            href: "/jobs",
            time: "Today",
            read: readIds.includes("notif-alerts"),
          });
        }
      } catch {}

      items.push(
        {
          id: "notif-jobs",
          title: "1,200+ Pan-India & Fresher Vacancies Live",
          subtitle: "Explore Tech & Non-Tech roles with AI match scores.",
          href: "/jobs",
          time: "1h ago",
          read: readIds.includes("notif-jobs"),
        },
        {
          id: "notif-campus",
          title: "All-India Coding & SQL Challenge",
          subtitle: "45-min timed coding test open in Campus Hub.",
          href: "/campus/exam",
          time: "Today",
          read: readIds.includes("notif-campus"),
        }
      );

      setNotifications(items);
    };

    buildNotifications();
    window.addEventListener("profile-updated", loadProfileMeta);
    window.addEventListener("profile-updated", buildNotifications);
    return () => {
      window.removeEventListener("profile-updated", loadProfileMeta);
      window.removeEventListener("profile-updated", buildNotifications);
    };
  }, [user]);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      const readIds = next.filter((n) => n.read).map((n) => n.id);
      localStorage.setItem("ai_job_portal_read_notifications", JSON.stringify(readIds));
      return next;
    });
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      localStorage.setItem(
        "ai_job_portal_read_notifications",
        JSON.stringify(next.map((n) => n.id))
      );
      return next;
    });
  };

  const resolvedAvatarSrc = avatarUrl
    ? avatarUrl.startsWith("http")
      ? avatarUrl
      : `${(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1").replace("/api/v1", "")}${avatarUrl}`
    : "";

  const handleSelectTheme = (target: ThemeMode) => {
    setTheme(target);
    localStorage.setItem(THEME_STORAGE_KEY, target);
    if (target === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    document.documentElement.style.colorScheme = target;
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const navLinkClass = (href: string) => {
    const active = pathname === href || (href !== "/" && pathname.startsWith(href));
    return `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      active
        ? "bg-slate-900 text-white"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;
  };

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-sm">
              TP
            </span>
            <span className="whitespace-nowrap text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              TalentPulse <span className="text-indigo-600">AI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link href="/" className={navLinkClass("/")}>
              Home
            </Link>
            <div className="group relative">
              <Link href="/jobs" className={navLinkClass("/jobs")}>
                Jobs
              </Link>
              <div className="invisible absolute left-0 top-full z-50 mt-1 w-[540px] rounded-2xl border border-slate-200 bg-white p-5 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
                <div className="grid grid-cols-3 gap-5">
                  <div>
                    <p className="pb-2 text-xs font-bold text-slate-900">Popular categories</p>
                    <div className="flex flex-col gap-1 text-xs">
                      {[
                        { label: "IT jobs", q: "IT" },
                        { label: "Sales jobs", q: "Sales" },
                        { label: "Marketing jobs", q: "Marketing" },
                        { label: "Data Science jobs", q: "Data" },
                        { label: "HR jobs", q: "HR" },
                        { label: "Engineering jobs", q: "Engineering" },
                      ].map((item) => (
                        <Link
                          key={item.label}
                          href={`/jobs?keyword=${encodeURIComponent(item.q)}`}
                          className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="border-l border-slate-100 pl-4">
                    <p className="pb-2 text-xs font-bold text-slate-900">Jobs in demand</p>
                    <div className="flex flex-col gap-1 text-xs">
                      {[
                        { label: "Fresher jobs", href: "/jobs?maxExperience=0" },
                        { label: "MNC jobs", href: "/jobs?keyword=MNC" },
                        { label: "Remote jobs", href: "/jobs?workMode=REMOTE" },
                        { label: "Work from home jobs", href: "/jobs?workMode=REMOTE" },
                        { label: "Walk-in jobs", href: "/jobs?workMode=ONSITE" },
                        { label: "Part-time jobs", href: "/jobs?keyword=Intern" },
                      ].map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="border-l border-slate-100 pl-4">
                    <p className="pb-2 text-xs font-bold text-slate-900">Jobs by location</p>
                    <div className="flex flex-col gap-1 text-xs">
                      {[
                        "Delhi",
                        "Mumbai",
                        "Bengaluru",
                        "Hyderabad",
                        "Chennai",
                        "Pune",
                      ].map((loc) => (
                        <Link
                          key={loc}
                          href={`/jobs?location=${encodeURIComponent(loc)}`}
                          className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                        >
                          Jobs in {loc}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <div className="flex items-center gap-3">
                    <Link href="/companies" className="font-semibold text-indigo-600 hover:underline">
                      🏢 Top Companies
                    </Link>
                    <Link href="/job-alerts" className="font-semibold text-indigo-600 hover:underline">
                      🔔 Job Alerts
                    </Link>
                  </div>
                  <Link href="/jobs" className="font-semibold text-slate-700 hover:text-indigo-600">
                    Browse all jobs &rarr;
                  </Link>
                </div>
              </div>
            </div>

            <div className="group relative">
              <Link href="/services" className={navLinkClass("/services")}>
                Services
              </Link>
              <div className="invisible absolute left-0 top-full z-50 mt-1 w-[580px] rounded-2xl border border-slate-200 bg-white p-5 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
                <div className="grid grid-cols-3 gap-5">
                  <div>
                    <p className="pb-2 text-xs font-bold text-slate-900">AI career tools</p>
                    <div className="flex flex-col gap-1 text-xs">
                      {[
                        { label: "AI job matcher", href: "/jobs" },
                        { label: "Resume score checker", href: "/resume" },
                        { label: "AI resume maker", href: "/profile" },
                        { label: "Interview Q&A", href: "/campus" },
                        { label: "AI mock interview", href: "/campus" },
                        { label: "Live AI coding test", href: "/campus/exam" },
                      ].map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="border-l border-slate-100 pl-4">
                    <p className="pb-2 text-xs font-bold text-slate-900">Premium services</p>
                    <div className="flex flex-col gap-1 text-xs">
                      <Link
                        href="/subscriptions"
                        className="flex items-center justify-between rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                      >
                        <span>TalentPulse Pro</span>
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">
                          Popular
                        </span>
                      </Link>
                      <Link
                        href="/resume"
                        className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                      >
                        Expert resume audit
                      </Link>
                      <Link
                        href="/profile"
                        className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                      >
                        Expert power profile
                      </Link>
                      <Link
                        href="/campus/exam"
                        className="flex items-center justify-between rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                      >
                        <span>Coding Bootcamps</span>
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-700">
                          New
                        </span>
                      </Link>
                    </div>
                  </div>

                  <div className="border-l border-slate-100 pl-4">
                    <p className="pb-2 text-xs font-bold text-slate-900">Free resources</p>
                    <div className="flex flex-col gap-1 text-xs">
                      <Link
                        href="/resume"
                        className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                      >
                        Resume samples
                      </Link>
                      <Link
                        href="/job-alerts"
                        className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                      >
                        Job alert templates
                      </Link>
                    </div>

                    <div className="mt-3 rounded-xl border border-rose-100 bg-rose-50/70 p-2.5">
                      <p className="text-[10px] font-bold text-slate-900">Promotional Offer</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                        <span className="font-bold text-rose-600">PROSALE</span> Flat 25% off on TalentPulse Pro.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Link href="/campus" className={navLinkClass("/campus")}>
              Campus
            </Link>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => handleSelectTheme("light")}
              className={`rounded-lg border py-2 text-xs font-semibold ${
                theme === "light"
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              ☀️ Light Theme
            </button>
            <button
              type="button"
              onClick={() => handleSelectTheme("dark")}
              className={`rounded-lg border py-2 text-xs font-semibold ${
                theme === "dark"
                  ? "border-red-600 bg-red-600 text-white"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              🌙 Dark Theme
            </button>
          </div>
          {!user && (
              <>
                <Link href="/register" className="rounded-lg px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50">
                  For Employers
                </Link>
              </>
            )}

            {user?.role === "RECRUITER" && (
              <>
                <Link href="/recruiter/dashboard" className={navLinkClass("/recruiter/dashboard")}>
                  Dashboard
                </Link>
                <Link href="/recruiter/jobs/new" className={navLinkClass("/recruiter/jobs/new")}>
                  Post Job
                </Link>
                <Link href="/recruiter/talent-search" className={navLinkClass("/recruiter/talent-search")}>
                  Talent Search
                </Link>
              </>
            )}
            {user?.role === "ADMIN" && (
              <>
                <Link href="/admin/dashboard" className={navLinkClass("/admin/dashboard")}>
                  Admin Panel
                </Link>
                <Link href="/admin/qa-reports" className={navLinkClass("/admin/qa-reports")}>
                  AI Eval &amp; QA
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <div
            role="group"
            aria-label="Theme Switcher"
            className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => handleSelectTheme("light")}
              aria-pressed={theme === "light"}
              title="Light Theme"
              className={`min-h-[30px] min-w-[30px] touch-manipulation rounded-md px-2 py-1 transition ${
                theme === "light"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ☀️<span className="hidden sm:inline"> Light</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectTheme("dark")}
              aria-pressed={theme === "dark"}
              title="Dark Theme"
              className={`min-h-[30px] min-w-[30px] touch-manipulation rounded-md px-2 py-1 transition ${
                theme === "dark"
                  ? "bg-red-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🌙<span className="hidden sm:inline"> Dark</span>
            </button>
          </div>
          {user ? (
            <div className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label="Toggle notifications"
                title="Notifications & Job Alerts"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
              >
                <span className="text-sm">🔔</span>
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute -right-12 top-full z-50 mt-2 w-[calc(100vw-2rem)] max-w-xs rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:right-0 sm:w-80">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <p className="text-sm font-bold text-slate-900">
                      Notifications ({unreadNotificationsCount})
                    </p>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-indigo-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>

                  <div className="mt-2.5 max-h-72 space-y-2 overflow-y-auto">
                    {notifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(item.id);
                          setNotificationsOpen(false);
                          router.push(item.href);
                        }}
                        className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                          item.read
                            ? "border-slate-100 bg-white opacity-75 hover:bg-slate-50"
                            : "border-indigo-100 bg-indigo-50/50 hover:bg-indigo-50"
                        }`}
                      >
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            item.read ? "bg-slate-300" : "bg-rose-600"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-bold text-slate-900">
                              {item.title}
                            </p>
                            <span className="shrink-0 text-[10px] text-slate-400">
                              {item.time}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                            {item.subtitle}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                    <Link
                      href="/job-alerts"
                      onClick={() => setNotificationsOpen(false)}
                      className="font-semibold text-indigo-600 hover:underline"
                    >
                      Manage Job Alerts &rarr;
                    </Link>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-slate-500 hover:text-slate-800"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setProfileDrawerOpen(true)}
                aria-label="Open profile and performance menu"
                className="relative flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pl-3 pr-1.5 shadow-xs transition hover:border-indigo-300"
              >
                <span className="flex flex-col gap-1" aria-hidden="true">
                  <span className="block h-0.5 w-4 rounded-full bg-slate-600" />
                  <span className="block h-0.5 w-4 rounded-full bg-slate-600" />
                  <span className="block h-0.5 w-3 rounded-full bg-slate-600" />
                </span>

                {resolvedAvatarSrc ? (
                  <img
                    src={resolvedAvatarSrc}
                    alt={user.fullName}
                    loading="eager"
                    decoding="async"
                    className="h-8 w-8 rounded-full object-cover object-top ring-1 ring-slate-200"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                )}

                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white">
                  2
                </span>
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
              >
                Register
              </Link>
            </div>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 md:hidden"
          >
            {mobileOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          <div className="grid grid-cols-2 gap-1.5 text-sm">
            <Link href="/" onClick={() => setMobileOpen(false)} className={navLinkClass("/")}>Home</Link>
            <Link href="/jobs" onClick={() => setMobileOpen(false)} className={navLinkClass("/jobs")}>Jobs</Link>
            <Link href="/companies" onClick={() => setMobileOpen(false)} className={navLinkClass("/companies")}>Companies</Link>
            <Link href="/services" onClick={() => setMobileOpen(false)} className={navLinkClass("/services")}>Services</Link>
            <Link href="/campus" onClick={() => setMobileOpen(false)} className={navLinkClass("/campus")}>Campus</Link>
            <Link href="/job-alerts" onClick={() => setMobileOpen(false)} className={navLinkClass("/job-alerts")}>Job Alerts</Link>
            {user?.role === "RECRUITER" && (
              <>
                <Link href="/recruiter/dashboard" onClick={() => setMobileOpen(false)} className={navLinkClass("/recruiter/dashboard")}>Dashboard</Link>
                <Link href="/recruiter/jobs/new" onClick={() => setMobileOpen(false)} className={navLinkClass("/recruiter/jobs/new")}>Post Job</Link>
              </>
            )}
            {user?.role === "ADMIN" && (
              <Link href="/admin/dashboard" onClick={() => setMobileOpen(false)} className={navLinkClass("/admin/dashboard")}>Admin Panel</Link>
            )}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => handleSelectTheme("light")}
              className={`rounded-lg border py-2 text-xs font-semibold ${
                theme === "light"
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              ☀️ Light Theme
            </button>
            <button
              type="button"
              onClick={() => handleSelectTheme("dark")}
              className={`rounded-lg border py-2 text-xs font-semibold ${
                theme === "dark"
                  ? "border-red-600 bg-red-600 text-white"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              🌙 Dark Theme
            </button>
          </div>
          {!user && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 sm:hidden">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-slate-900 py-2 text-center text-xs font-semibold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>

    {profileDrawerOpen && user && (
      <div
        className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
        onClick={() => setProfileDrawerOpen(false)}
      >
        <div
          className="flex h-full w-full max-w-sm flex-col bg-white p-6 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setProfileDrawerOpen(false)}
              aria-label="Close profile menu"
              className="rounded-lg px-2 py-1 text-lg font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              ✕
            </button>
          </div>

          {/* User Photo + Progress Ring + Name */}
          <div className="mt-1 flex items-center gap-4">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-emerald-500 p-0.5">
              {resolvedAvatarSrc ? (
                <button
                  type="button"
                  onClick={() => setPhotoPreviewOpen(true)}
                  title="View HD Photo"
                  className="h-full w-full overflow-hidden rounded-full focus:outline-none"
                >
                  <img
                    src={resolvedAvatarSrc}
                    alt={user.fullName}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full rounded-full object-cover object-top transition hover:scale-105"
                  />
                </button>
              ) : (
                <span className="flex h-full w-full items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white">
                  {user.fullName.charAt(0).toUpperCase()}
                </span>
              )}
              <span className="absolute -bottom-2 rounded-full border border-emerald-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                {profileCompletion}%
              </span>
            </div>

            <div className="min-w-0">
              <p className="truncate text-base font-bold text-slate-900">{user.fullName}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                {profileSubtitle || user.email}
              </p>
              <Link
                href={
                  user.role === "RECRUITER"
                    ? "/recruiter/dashboard"
                    : user.role === "ADMIN"
                    ? "/admin/dashboard"
                    : "/profile"
                }
                onClick={() => setProfileDrawerOpen(false)}
                className="mt-1.5 inline-block text-xs font-bold text-indigo-600 hover:underline"
              >
                View &amp; Update Profile
              </Link>
            </div>
          </div>

          <hr className="my-5 border-slate-200" />

          {/* Your Profile Performance (Last 90 days) */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Your profile performance</h3>
              <span className="text-[11px] text-slate-400">Last 90 days</span>
            </div>

            <div className="mt-3 grid grid-cols-2 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
              <div className="pr-2">
                <p className="text-xl font-extrabold text-slate-900">
                  {searchAppearances}
                  {searchAppearances > 0 && (
                    <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-rose-600 align-top" />
                  )}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600">Search Appearances</p>
                <Link
                  href="/profile?tab=insights"
                  onClick={() => setProfileDrawerOpen(false)}
                  className="mt-1.5 inline-block text-xs font-bold text-indigo-600 hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="pl-2">
                <p className="text-xl font-extrabold text-slate-900">
                  {recruiterActions}
                  {recruiterActions > 0 && (
                    <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-rose-600 align-top" />
                  )}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600">Recruiter Actions</p>
                <Link
                  href="/applications"
                  onClick={() => setProfileDrawerOpen(false)}
                  className="mt-1.5 inline-block text-xs font-bold text-indigo-600 hover:underline"
                >
                  View all
                </Link>
              </div>
            </div>
            <p className="mt-1.5 text-[10px] text-slate-400">
              Updates automatically based on HR shortlist/interview actions &amp; profile visibility.
            </p>
          </div>

          {/* Drawer Navigation Links */}
          <nav className="mt-6 space-y-1 text-sm">
            <Link
              href="/services"
              onClick={() => setProfileDrawerOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-700 hover:bg-slate-100"
            >
              <span>🧭</span>
              <span>Career guidance</span>
            </Link>
            {user.role === "SEEKER" && (
              <button
                type="button"
                onClick={() => {
                  setProfileDrawerOpen(false);
                  window.dispatchEvent(new Event("open-onboarding-drawer"));
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-slate-700 hover:bg-slate-100"
              >
                <span>✨</span>
                <span>AI Profile Setup Assistant</span>
              </button>
            )}
            <Link
              href="/profile"
              onClick={() => setProfileDrawerOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-700 hover:bg-slate-100"
            >
              <span>⚙️</span>
              <span>Settings</span>
            </Link>
            <Link
              href="/legal/privacy-policy"
              onClick={() => setProfileDrawerOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-700 hover:bg-slate-100"
            >
              <span>❓</span>
              <span>FAQs</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setProfileDrawerOpen(false);
                handleLogout();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-semibold text-rose-600 hover:bg-rose-50"
            >
              <span>↪️</span>
              <span>Logout</span>
            </button>
          </nav>
        </div>
      </div>
    )}
    {photoPreviewOpen && resolvedAvatarSrc && user && (
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
        onClick={() => setPhotoPreviewOpen(false)}
      >
        <div
          className="relative max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-white p-2 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setPhotoPreviewOpen(false)}
            aria-label="Close HD preview"
            className="absolute right-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-bold text-white hover:bg-slate-900"
          >
            ✕
          </button>
          <img
            src={resolvedAvatarSrc}
            alt={user.fullName}
            className="max-h-[75vh] w-full rounded-xl object-contain"
          />
          <p className="py-2 text-center text-xs font-semibold text-slate-700">
            {user.fullName} — HD Profile Photo
          </p>
        </div>
      </div>
    )}
    </>
  );
}
