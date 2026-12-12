"use client";

import { useEffect, useState } from "react";
import { jobService } from "@/services/jobService";
import { Job } from "@/types/job";
import { JobCard } from "@/components/jobs/JobCard";

export default function SavedJobsPage() {
  const [saved, setSaved] = useState<Array<{ id: string; job: Job }>>([]);

  useEffect(() => {
    jobService.listSavedJobs().then(setSaved).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Saved Jobs</h1>
      {saved.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          No saved jobs yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {saved.map((item) => (
            <JobCard key={item.id} job={{ ...item.job, skillsRequired: [] }} />
          ))}
        </div>
      )}
    </div>
  );
}
