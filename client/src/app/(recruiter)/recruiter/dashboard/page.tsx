"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest } from "@/services/apiClient";
import { Job } from "@/types/job";

export default function RecruiterDashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    apiRequest<Job[]>("/recruiter/jobs").then(setJobs).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Recruiter Dashboard</h1>
          <p className="text-sm text-slate-500">Manage your posted jobs and AI-ranked applicants.</p>
        </div>
        <Link
          href="/recruiter/jobs/new"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          + Post New Job
        </Link>
      </div>

      <div className="space-y-3">
        {jobs.map((job) => (
          <div key={job.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <h2 className="font-semibold">{job.title}</h2>
              <p className="text-xs text-slate-500">
                {job.location} · {job.status} · {job._count?.applications ?? 0} Applicants
              </p>
            </div>
            <Link
              href={`/recruiter/jobs/${job.id}/applicants`}
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              View Ranked Applicants &rarr;
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
