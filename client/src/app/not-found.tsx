import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
          404 · Page Not Found
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900">
          This page or job listing is no longer available
        </h1>
        <p className="text-xs text-slate-500">
          Explore active AI-matched jobs or check your saved job alerts.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/jobs"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            Browse Active Jobs
          </Link>
          <Link
            href="/job-alerts"
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Job Alerts
          </Link>
        </div>
      </div>
    </div>
  );
}
