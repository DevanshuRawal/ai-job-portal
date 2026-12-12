"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/apiClient";

interface Overview {
  totalUsers: number;
  seekers: number;
  recruiters: number;
  totalCompanies: number;
  totalJobs: number;
  totalApplications: number;
}

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [users, setUsers] = useState<Array<{ id: string; fullName: string; email: string; role: string; isActive: boolean }>>([]);
  const [jobs, setJobs] = useState<Array<{ id: string; title: string; moderationStatus: string; company?: { name: string } }>>([]);

  const loadAll = () => {
    apiRequest<Overview>("/admin/overview").then(setOverview).catch(() => {});
    apiRequest<typeof users>("/admin/users").then(setUsers).catch(() => {});
    apiRequest<typeof jobs>("/admin/jobs").then(setJobs).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleUser = async (id: string, current: boolean) => {
    await apiRequest(`/admin/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !current }),
    });
    loadAll();
  };

  const moderateJob = async (id: string, moderationStatus: string) => {
    await apiRequest(`/admin/jobs/${id}/moderate`, {
      method: "PATCH",
      body: JSON.stringify({ moderationStatus }),
    });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Overview &amp; Governance</h1>

      {overview && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {[
            ["Total Users", overview.totalUsers],
            ["Seekers", overview.seekers],
            ["Recruiters", overview.recruiters],
            ["Companies", overview.totalCompanies],
            ["Jobs", overview.totalJobs],
            ["Applications", overview.totalApplications],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-2xl font-bold">{val}</p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 font-semibold">User Governance</h2>
        <div className="space-y-2 text-sm">
          {users.map((u) => (
            <div key={u.id} className="flex items-center justify-between border-b border-slate-100 py-2">
              <div>
                <span className="font-medium">{u.fullName}</span>{" "}
                <span className="text-xs text-slate-500">({u.email}) · {u.role}</span>
              </div>
              {u.role !== "ADMIN" && (
                <button
                  onClick={() => toggleUser(u.id, u.isActive)}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-100"
                >
                  {u.isActive ? "Suspend" : "Activate"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 font-semibold">Job Moderation</h2>
        <div className="space-y-2 text-sm">
          {jobs.map((j) => (
            <div key={j.id} className="flex items-center justify-between border-b border-slate-100 py-2">
              <div>
                <span className="font-medium">{j.title}</span>{" "}
                <span className="text-xs text-slate-500">({j.company?.name}) · {j.moderationStatus}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => moderateJob(j.id, "APPROVED")}
                  className="rounded border border-emerald-300 px-2.5 py-1 text-xs text-emerald-700"
                >
                  Approve
                </button>
                <button
                  onClick={() => moderateJob(j.id, "REJECTED")}
                  className="rounded border border-rose-300 px-2.5 py-1 text-xs text-rose-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
