"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { jobService } from "@/services/jobService";
import { Job } from "@/types/job";

interface JobAlert {
  id: string;
  title: string;
  keyword: string;
  location: string;
  experience: string;
  frequency: string;
  active: boolean;
}

export default function JobAlertsPage() {
  const [alerts, setAlerts] = useState<JobAlert[]>([]);
  const [liveJobs, setLiveJobs] = useState<Job[]>([]);
  const [form, setForm] = useState({
    title: "",
    keyword: "",
    location: "",
    experience: "0-2 Yrs",
    frequency: "Daily",
  });

  useEffect(() => {
    jobService.listJobs().then(setLiveJobs).catch(() => {});

    const saved = JSON.parse(localStorage.getItem("ai_job_portal_alerts") || "[]") as JobAlert[];
    if (saved.length > 0) {
      setAlerts(saved);
    } else {
      const defaults: JobAlert[] = [
        {
          id: "alert-default-1",
          title: "Full Stack / React Alert",
          keyword: "React",
          location: "Remote",
          experience: "0-2 Yrs",
          frequency: "Daily",
          active: true,
        },
      ];
      setAlerts(defaults);
      localStorage.setItem("ai_job_portal_alerts", JSON.stringify(defaults));
    }
  }, []);

  const syncAlerts = (nextList: JobAlert[]) => {
    setAlerts(nextList);
    localStorage.setItem("ai_job_portal_alerts", JSON.stringify(nextList));
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.keyword.trim() && !form.location.trim()) return;

    const newAlert: JobAlert = {
      id: `alert-${Date.now()}`,
      title:
        form.title.trim() ||
        `${form.keyword || "All Roles"} ${form.location ? `in ${form.location}` : ""}`.trim(),
      keyword: form.keyword.trim(),
      location: form.location.trim(),
      experience: form.experience,
      frequency: form.frequency,
      active: true,
    };

    syncAlerts([newAlert, ...alerts]);
    setForm({ title: "", keyword: "", location: "", experience: "0-2 Yrs", frequency: "Daily" });
  };

  const toggleAlert = (id: string) => {
    syncAlerts(alerts.map((a) => (a.id === id ? { ...a, active: !a.active } : a)));
  };

  const deleteAlert = (id: string) => {
    syncAlerts(alerts.filter((a) => a.id !== id));
  };

  const getMatchingJobsCount = (alert: JobAlert) => {
    const kw = (alert.keyword || "").toLowerCase();
    const loc = (alert.location || "").toLowerCase();
    return liveJobs.filter((job) => {
      const mKw =
        !kw ||
        job.title.toLowerCase().includes(kw) ||
        job.description.toLowerCase().includes(kw) ||
        job.skillsRequired.some((s) => s.toLowerCase().includes(kw));
      const mLoc = !loc || job.location.toLowerCase().includes(loc);
      return mKw && mLoc;
    }).length;
  };

  const alertMatchedJobs = (() => {
    const activeAlerts = alerts.filter((a) => a.active);
    const matched = liveJobs.filter((job) =>
      activeAlerts.some((alert) => {
        const kw = (alert.keyword || "").toLowerCase();
        const loc = (alert.location || "").toLowerCase();
        const mKw =
          !kw ||
          job.title.toLowerCase().includes(kw) ||
          job.description.toLowerCase().includes(kw) ||
          job.skillsRequired.some((s) => s.toLowerCase().includes(kw));
        const mLoc = !loc || job.location.toLowerCase().includes(loc);
        return mKw && mLoc;
      })
    );
    const seen = new Set(matched.map((j) => j.id));
    const combined = [...matched];
    for (const j of liveJobs) {
      if (combined.length >= 10) break;
      if (!seen.has(j.id)) {
        seen.add(j.id);
        combined.push(j);
      }
    }
    return combined.slice(0, 10);
  })();

  return (
    <div className="grid gap-8 md:grid-cols-3">
      {/* Left: Create Alert */}
      <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-lg font-bold text-slate-900">Create Job Alert</h1>
        <p className="mt-1 mb-4 text-xs text-slate-500">
          Set alerts by skill or city to track matching Tech &amp; Non-Tech openings.
        </p>

        <form onSubmit={handleCreateAlert} className="space-y-3 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Alert Name (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Remote Next.js Roles"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Role / Skill / Category *
            </label>
            <input
              type="text"
              placeholder="e.g. React, Python, HR"
              value={form.keyword}
              onChange={(e) => setForm({ ...form, keyword: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Preferred Location
            </label>
            <input
              type="text"
              placeholder="e.g. Bengaluru, Remote, Pune"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Experience</label>
              <select
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none"
              >
                <option>0 Yrs (Fresher)</option>
                <option>0-2 Yrs</option>
                <option>2-5 Yrs</option>
                <option>5+ Yrs</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Frequency</label>
              <select
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none"
              >
                <option>Instant</option>
                <option>Daily</option>
                <option>Weekly</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
          >
            Save Job Alert
          </button>
        </form>
      </div>

      {/* Right: Saved Alerts */}
      <div className="space-y-4 md:col-span-2">
        <h2 className="text-lg font-bold text-slate-900">
          Your Saved Job Alerts ({alerts.length})
        </h2>

        {alerts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No active job alerts. Create one using the form.
          </div>
        ) : (
          alerts.map((alert) => {
            const matches = getMatchingJobsCount(alert);
            return (
              <div
                key={alert.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{alert.title}</h3>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                        alert.active
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-slate-100 text-slate-600"
                      }`}
                    >
                      {alert.active ? "Active" : "Paused"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Keyword: <strong>{alert.keyword || "Any"}</strong> · Location:{" "}
                    <strong>{alert.location || "Any"}</strong> · {alert.experience} · {alert.frequency}
                  </p>
                  <Link
                    href={`/jobs?keyword=${encodeURIComponent(alert.keyword)}&location=${encodeURIComponent(alert.location)}`}
                    className="mt-1.5 inline-block text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    {matches} live matching job(s) &rarr;
                  </Link>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleAlert(alert.id)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                  >
                    {alert.active ? "Pause" : "Resume"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAlert(alert.id)}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}

        {/* 10 Live Alert-Matched Vacancies */}
        <div className="space-y-3 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Latest Alert-Matched Vacancies ({alertMatchedJobs.length})
            </h2>
            <Link href="/jobs" className="text-xs font-semibold text-indigo-600 hover:underline">
              Explore all jobs &rarr;
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {alertMatchedJobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{job.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {job.company?.name || "Hiring Company"} · {job.location}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                  <span className="font-semibold text-emerald-700">
                    {job.salaryMin && job.salaryMax
                      ? `₹${(job.salaryMin / 100000).toFixed(1)}–${(job.salaryMax / 100000).toFixed(1)} LPA`
                      : "Competitive"}
                  </span>
                  <Link href={`/jobs/${job.id}`} className="font-semibold text-indigo-600 hover:underline">
                    View &amp; Apply &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
