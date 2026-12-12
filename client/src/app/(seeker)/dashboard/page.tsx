"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/apiClient";
import { jobService } from "@/services/jobService";
import { Job } from "@/types/job";
import { SeekerProfile } from "@/types/user";
import { AtsScoreGauge } from "@/components/seeker/AtsScoreGauge";
import { JobCard } from "@/components/jobs/JobCard";

export default function SeekerDashboardPage() {
  const [profile, setProfile] = useState<SeekerProfile | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ profile: SeekerProfile }>("/seeker/profile")
      .then((d) => setProfile(d.profile))
      .catch(() => {});
    jobService
      .recommendedJobs()
      .then(setJobs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold">Seeker Dashboard</h1>
          <p className="text-sm text-slate-500">
            {profile?.headline || "Complete your profile and resume to boost your match scores."}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(profile?.skills || []).map((s) => (
              <span key={s} className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                {s}
              </span>
            ))}
          </div>
        </div>
        {typeof profile?.atsScore === "number" && <AtsScoreGauge score={profile.atsScore} />}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">AI Recommended Jobs</h2>
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
