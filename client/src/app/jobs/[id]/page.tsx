"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { jobService } from "@/services/jobService";
import { Job } from "@/types/job";
import { MatchScoreBadge } from "@/components/jobs/MatchScoreBadge";
import { useAuthStore } from "@/store/authStore";
import { apiRequest } from "@/services/apiClient";

interface SavedResumeMeta {
  fileName?: string;
  resumeUrl?: string;
  atsScore?: number;
}

export default function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedResume, setSavedResume] = useState<SavedResumeMeta | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [tailored, setTailored] = useState<{ tailoredBullets: string[]; coverLetter: string } | null>(null);
  const [tailoring, setTailoring] = useState(false);
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const localResume = localStorage.getItem("talentpulse_saved_resume");
    if (localResume) {
      try {
        setSavedResume(JSON.parse(localResume) as SavedResumeMeta);
      } catch {}
    }

    if (id) {
      jobService.getJob(id).then(setJob).catch(() => setErrorMsg("Job not found"));
    }
    if (user?.role === "SEEKER" && id) {
      jobService
        .myApplications()
        .then((apps) => {
          if (apps.some((a) => a.jobId === id || a.job?.id === id)) {
            setApplied(true);
          }
        })
        .catch(() => {});

      apiRequest<{ profile?: { resumeUrl?: string; atsScore?: number } }>("/seeker/profile")
        .then((res) => {
          if (res.profile?.resumeUrl) {
            setSavedResume((prev) => ({
              fileName: prev?.fileName || res.profile?.resumeUrl?.split("/").pop() || "Saved Resume.pdf",
              resumeUrl: res.profile?.resumeUrl,
              atsScore: res.profile?.atsScore ?? prev?.atsScore,
            }));
          }
        })
        .catch(() => {});
    }
  }, [id, user]);

  const handleApply = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setErrorMsg("");
    setStatusMsg("");
    try {
      await jobService.apply(id);
      setApplied(true);
      setStatusMsg(
        savedResume?.fileName
          ? `Applied successfully with auto-attached resume "${savedResume.fileName}"! Match score snapshot saved.`
          : "Applied successfully! Match score snapshot saved."
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not apply";
      if (msg.toLowerCase().includes("already applied")) {
        setApplied(true);
      }
      setErrorMsg(msg);
    }
  };

  const handleSaveJob = async () => {
    setErrorMsg("");
    try {
      await jobService.saveJob(id);
      setSaved(true);
      setStatusMsg("Job saved!");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save job");
    }
  };

  const handleTailorResume = async () => {
    if (!job) return;
    setTailoring(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/resume-tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: job.title,
          company: job.company?.name,
          requiredSkills: job.skillsRequired,
          candidateName: user?.fullName || "Candidate",
        }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
        data?: { tailoredBullets: string[]; coverLetter: string };
      };
      if (res.ok && json.success && json.data) {
        setTailored(json.data);
      } else {
        setErrorMsg(json.error || "Could not generate tailored resume & cover letter.");
      }
    } catch {
      setErrorMsg("Network error while tailoring resume.");
    } finally {
      setTailoring(false);
    }
  };

  if (!job) {
    return <div className="text-sm text-slate-500">{errorMsg || "Loading job details..."}</div>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{job.title}</h1>
            <p className="text-sm text-slate-500">
              {job.company?.name} · {job.location} · {job.jobType.replace("_", " ")}
            </p>
          </div>
          {job.match && <MatchScoreBadge score={job.match.match_score} />}
        </div>

        <div className="flex flex-wrap gap-2">
          {job.skillsRequired.map((s) => (
            <span key={s} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              {s}
            </span>
          ))}
        </div>

        <hr className="border-slate-100" />
        <div>
          <h2 className="font-semibold">Description</h2>
          <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{job.description}</p>
        </div>
        {job.requirements && (
          <div>
            <h2 className="font-semibold">Requirements</h2>
            <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{job.requirements}</p>
          </div>
        )}

        {statusMsg && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {errorMsg}
          </div>
        )}

        {savedResume?.fileName && (
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs font-medium text-indigo-800">
            📄 Auto-attaching saved resume: <strong>{savedResume.fileName}</strong>
            {typeof savedResume.atsScore === "number" ? ` (ATS: ${savedResume.atsScore}/100)` : ""}
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={handleApply}
            disabled={applied}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition ${
              applied
                ? "cursor-default bg-emerald-600"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {applied ? "Applied ✓" : "One-Click Apply"}
          </button>
          <button
            type="button"
            onClick={handleTailorResume}
            disabled={tailoring}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            {tailoring ? "Tailoring..." : "AI Tailor Resume & Cover Letter"}
          </button>
          {user?.role === "SEEKER" && (
            <button
              onClick={handleSaveJob}
              disabled={saved}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-70"
            >
              {saved ? "Saved ✓" : "Save Job"}
            </button>
          )}
        </div>

        {tailored && (
          <div className="mt-4 space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 text-xs">
            <h3 className="font-bold text-slate-900">Tailored Resume Impact Bullets</h3>
            <ul className="list-disc space-y-1 pl-4 text-slate-700">
              {tailored.tailoredBullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
            <h3 className="pt-1 font-bold text-slate-900">Tailored Cover Letter</h3>
            <pre className="whitespace-pre-wrap font-sans text-slate-700">{tailored.coverLetter}</pre>
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">AI Match Breakdown</h2>
        {job.match ? (
          <div className="space-y-4 text-sm">
            <p className="text-slate-600">{job.match.ai_summary}</p>
            <div>
              <p className="font-semibold text-emerald-700">Matched Skills</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {job.match.matched_skills.length > 0 ? (
                  job.match.matched_skills.map((s) => (
                    <span key={s} className="rounded bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">None yet</span>
                )}
              </div>
            </div>
            <div>
              <p className="font-semibold text-rose-700">Missing Skills (Gaps)</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {job.match.missing_skills.length > 0 ? (
                  job.match.missing_skills.map((s) => (
                    <span key={s} className="rounded bg-rose-50 px-2 py-0.5 text-xs text-rose-700">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-emerald-600">All required skills covered!</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Sign in as a Job Seeker and update your skills to see your personalized AI match score.
          </p>
        )}
      </div>
    </div>
  );
}
