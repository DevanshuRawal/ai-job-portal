"use client";

import { useEffect, useState } from "react";
import { jobService } from "@/services/jobService";
import { aiService } from "@/services/aiService";
import { Application } from "@/types/application";
import { MatchScoreBadge } from "@/components/jobs/MatchScoreBadge";
import { AtsScoreGauge } from "@/components/seeker/AtsScoreGauge";

export default function SeekerApplicationsPage() {
  const [activeTab, setActiveTab] = useState<"applications" | "ats">("applications");
  const [apps, setApps] = useState<Application[]>([]);

  // ATS Resume state
  const [resumeText, setResumeText] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [atsResult, setAtsResult] = useState<Awaited<ReturnType<typeof aiService.analyzeResume>> | null>(null);
  const [atsError, setAtsError] = useState("");
  const [atsLoading, setAtsLoading] = useState(false);

  useEffect(() => {
    jobService.myApplications().then(setApps).catch(() => {});
  }, []);

  const onUploadPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) return;
    setAtsError("");
    setAtsLoading(true);
    try {
      const data = await aiService.uploadResumePdf(pdfFile);
      setAtsResult(data);
    } catch (err) {
      setAtsError(err instanceof Error ? err.message : "PDF upload failed");
    } finally {
      setAtsLoading(false);
    }
  };

  const onAnalyzeText = async (e: React.FormEvent) => {
    e.preventDefault();
    setAtsError("");
    setAtsLoading(true);
    try {
      const data = await aiService.analyzeResume(resumeText);
      setAtsResult(data);
    } catch (err) {
      setAtsError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setAtsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Applications &amp; ATS Resume</h1>
          <p className="text-xs text-slate-500">
            Track your job applications and run AI ATS resume audits in one place.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("applications")}
            className={`rounded-lg px-3.5 py-1.5 transition ${
              activeTab === "applications"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            📋 My Applications ({apps.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ats")}
            className={`rounded-lg px-3.5 py-1.5 transition ${
              activeTab === "ats"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            📄 ATS Resume Audit
          </button>
        </div>
      </div>

      {activeTab === "applications" ? (
        apps.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            You haven&apos;t applied to any jobs yet.
          </div>
        ) : (
          <div className="space-y-3">
            {apps.map((app) => (
              <div key={app.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold">{app.job?.title}</h2>
                    <p className="text-xs text-slate-500">
                      {app.job?.company?.name} · {app.job?.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {typeof app.matchScore === "number" && <MatchScoreBadge score={app.matchScore} />}
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {app.status}
                    </span>
                  </div>
                </div>
                {app.aiSummary && <p className="mt-2 text-xs text-slate-600">{app.aiSummary}</p>}
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold">AI Resume Analyzer &amp; ATS Audit</h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload your PDF or paste resume text to extract skills and get an instant ATS score.
            </p>

            {atsError && (
              <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {atsError}
              </div>
            )}

            <form
              onSubmit={onUploadPdf}
              className="mt-4 flex flex-col gap-2 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center"
            >
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="flex-1 text-sm text-slate-600"
              />
              <button
                type="submit"
                disabled={!pdfFile || atsLoading}
                className="rounded-lg border border-indigo-600 px-4 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
              >
                Upload &amp; Parse PDF
              </button>
            </form>

            <form onSubmit={onAnalyzeText} className="mt-4 space-y-4">
              <textarea
                rows={6}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste resume content (experience, skills, education, metrics)..."
                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                required
              />
              <button
                disabled={atsLoading}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {atsLoading ? "Analyzing..." : "Analyze & Update Profile"}
              </button>
            </form>
          </div>

          {atsResult && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">ATS Report</h3>
                <AtsScoreGauge score={atsResult.atsScore} />
              </div>
              <div>
                <p className="text-sm font-semibold">Extracted Skills</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {atsResult.skills.map((s) => (
                    <span key={s} className="rounded bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              {atsResult.atsFeedback?.strengths && (
                <div>
                  <p className="text-sm font-semibold text-emerald-700">Strengths</p>
                  <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
                    {atsResult.atsFeedback.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
              {atsResult.atsFeedback?.formatting_tips && (
                <div>
                  <p className="text-sm font-semibold text-rose-700">Improvements</p>
                  <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
                    {atsResult.atsFeedback.formatting_tips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
