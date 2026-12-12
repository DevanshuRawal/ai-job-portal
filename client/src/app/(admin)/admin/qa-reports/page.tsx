"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/apiClient";

interface QaReportSection {
  id: string;
  title: string;
  status: "PASS" | "WARN";
  summary: string;
  metrics: Array<{ label: string; value: string }>;
  checks: string[];
}

interface QaSummaryResponse {
  feedbackLoop: {
    totalJobs: number;
    totalApplications: number;
    shortlistedOrOffered: number;
    conversionRatePercent: number;
    avgMatchScore: number;
  };
  reports: QaReportSection[];
}

export default function AdminQaReportsPage() {
  const [data, setData] = useState<QaSummaryResponse | null>(null);
  const [activeTab, setActiveTab] = useState<string>("all");

  useEffect(() => {
    apiRequest<QaSummaryResponse>("/admin/qa-reports").then(setData).catch(() => {});
  }, []);

  if (!data) {
    return <div className="text-sm text-slate-500">Loading AI Evaluation &amp; QA Reports...</div>;
  }

  const visibleReports =
    activeTab === "all" ? data.reports : data.reports.filter((r) => r.id === activeTab);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Evaluation &amp; QA Reports</h1>
        <p className="text-sm text-slate-500">
          Live feedback loop metrics, retrieval evaluation, hallucination/judge checks, security, and performance reports.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">Total Applications</p>
          <p className="text-2xl font-bold">{data.feedbackLoop.totalApplications}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">Shortlisted / Interview / Offer</p>
          <p className="text-2xl font-bold">{data.feedbackLoop.shortlistedOrOffered}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">Pipeline Conversion</p>
          <p className="text-2xl font-bold">{data.feedbackLoop.conversionRatePercent}%</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">Avg Application Match</p>
          <p className="text-2xl font-bold">{data.feedbackLoop.avgMatchScore}%</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab("all")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
            activeTab === "all"
              ? "bg-indigo-600 text-white"
              : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          All 5 Reports
        </button>
        {data.reports.map((r) => (
          <button
            key={r.id}
            onClick={() => setActiveTab(r.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              activeTab === r.id
                ? "bg-indigo-600 text-white"
                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {r.title.replace(" Report", "")}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visibleReports.map((report) => (
          <div key={report.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">{report.title}</h2>
                <p className="text-sm text-slate-600">{report.summary}</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {report.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {report.metrics.map((m) => (
                <div key={m.label} className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{m.label}</p>
                  <p className="text-sm font-bold text-slate-900">{m.value}</p>
                </div>
              ))}
            </div>

            <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600">
              {report.checks.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
