"use client";

import { useState } from "react";
import { aiService } from "@/services/aiService";
import { AtsScoreGauge } from "@/components/seeker/AtsScoreGauge";

export default function SeekerResumePage() {
  const [resumeText, setResumeText] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof aiService.analyzeResume>> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onUploadPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) return;
    setError("");
    setLoading(true);
    try {
      const data = await aiService.uploadResumePdf(pdfFile);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF upload failed");
    } finally {
      setLoading(false);
    }
  };

  const onAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await aiService.analyzeResume(resumeText);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold">AI Resume Analyzer &amp; ATS Audit</h1>
        <p className="mt-1 text-sm text-slate-500">
          Paste your resume text to extract skills, generate embeddings, and get an ATS score.
        </p>

        {error && (
          <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>
        )}

        <form onSubmit={onUploadPdf} className="mt-4 flex flex-col gap-2 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center">
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
            className="flex-1 text-sm text-slate-600"
          />
          <button
            type="submit"
            disabled={!pdfFile || loading}
            className="rounded-lg border border-indigo-600 px-4 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
          >
            Upload &amp; Parse PDF
          </button>
        </form>

        <form onSubmit={onAnalyze} className="mt-4 space-y-4">
          <textarea
            rows={7}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste resume content (experience, skills, education, metrics)..."
            className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            required
          />
          <button
            disabled={loading}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Analyzing..." : "Analyze & Update Profile"}
          </button>
        </form>
      </div>

      {result && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">ATS Report</h2>
            <AtsScoreGauge score={result.atsScore} />
          </div>
          <div>
            <p className="text-sm font-semibold">Extracted Skills</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {result.skills.map((s) => (
                <span key={s} className="rounded bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">
                  {s}
                </span>
              ))}
            </div>
          </div>
          {result.atsFeedback?.strengths && (
            <div>
              <p className="text-sm font-semibold text-emerald-700">Strengths</p>
              <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
                {result.atsFeedback.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {result.atsFeedback?.formatting_tips && (
            <div>
              <p className="text-sm font-semibold text-rose-700">Improvements</p>
              <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
                {result.atsFeedback.formatting_tips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
