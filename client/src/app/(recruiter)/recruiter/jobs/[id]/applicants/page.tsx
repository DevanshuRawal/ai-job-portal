"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest } from "@/services/apiClient";
import { Application } from "@/types/application";
import { MatchScoreBadge } from "@/components/jobs/MatchScoreBadge";
import {
  CandidateDossier,
  CandidateDossierDrawer,
} from "@/components/recruiter/CandidateDossierDrawer";

interface ApplicantWithDossier extends Application {
  dossier?: CandidateDossier;
}

export default function RankedApplicantsPage() {
  const { id } = useParams<{ id: string }>();
  const [apps, setApps] = useState<ApplicantWithDossier[]>([]);
  const [selectedDossier, setSelectedDossier] = useState<CandidateDossier | null>(null);

  const load = () => {
    apiRequest<ApplicantWithDossier[]>(`/recruiter/jobs/${id}/applicants`)
      .then(setApps)
      .catch(() => {});
  };

  useEffect(() => {
    if (id) load();
  }, [id]);

  const updateStatus = async (appId: string, status: string) => {
    await apiRequest(`/recruiter/applications/${appId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    load();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">AI-Ranked Applicants</h1>
      {apps.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          No applicants yet.
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map((app) => (
            <div key={app.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold">{app.seeker?.fullName}</h2>
                  <p className="text-xs text-slate-500">
                    {app.seeker?.email} · {app.seeker?.experienceYears} yrs exp
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {typeof app.matchScore === "number" && <MatchScoreBadge score={app.matchScore} />}
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{app.status}</span>
                </div>
              </div>
              {app.aiSummary && <p className="rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700">{app.aiSummary}</p>}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {["SHORTLISTED", "INTERVIEW", "OFFERED", "REJECTED"].map((st) => (
                    <button
                      key={st}
                      onClick={() => updateStatus(app.id, st)}
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-100"
                    >
                      {st}
                    </button>
                  ))}
                </div>
                {app.dossier && (
                  <button
                    onClick={() => setSelectedDossier(app.dossier!)}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    View Full Profile
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <CandidateDossierDrawer dossier={selectedDossier} onClose={() => setSelectedDossier(null)} />
    </div>
  );
}
