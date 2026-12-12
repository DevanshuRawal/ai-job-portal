import Link from "next/link";
import { Job } from "@/types/job";
import { MatchScoreBadge } from "./MatchScoreBadge";

export function JobCard({ job }: { job: Job }) {
  const companyName = job.company?.name || "Company";
  const salaryLabel =
    job.salaryMin && job.salaryMax
      ? `₹${Math.round(job.salaryMin / 100000)}-${Math.round(job.salaryMax / 100000)} LPA`
      : null;

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white">
              {companyName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">
                {job.title}
              </h3>
              <p className="text-xs font-medium text-slate-500">
                {companyName} · {job.location}
              </p>
            </div>
          </div>
          {job.match && <MatchScoreBadge score={job.match.match_score} />}
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {job.skillsRequired.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">{job.description}</p>
        {job.match?.ai_summary && (
          <p className="mt-3 rounded-lg bg-indigo-50/70 px-2.5 py-1.5 text-xs font-medium text-indigo-800">
            {job.match.ai_summary}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
            {job.jobType.replace("_", " ")}
          </span>
          {salaryLabel && (
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              {salaryLabel}
            </span>
          )}
        </div>
        <Link
          href={`/jobs/${job.id}`}
          className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
        >
          View Details &rarr;
        </Link>
      </div>
    </div>
  );
}
