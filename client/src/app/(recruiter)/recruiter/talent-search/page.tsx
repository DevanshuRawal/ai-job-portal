"use client";

import { useState } from "react";
import { apiRequest } from "@/services/apiClient";
import {
  CandidateDossier,
  CandidateDossierDrawer,
} from "@/components/recruiter/CandidateDossierDrawer";

interface TalentItem {
  user_id: string;
  full_name: string;
  headline: string;
  relevance_score: number;
  matched_terms: string[];
  skills: string[];
  experience_years: number;
}

export default function TalentSearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TalentItem[]>([]);
  const [selectedDossier, setSelectedDossier] = useState<CandidateDossier | null>(null);

  const onSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await apiRequest<TalentItem[]>("/recruiter/talent-search", {
      method: "POST",
      body: JSON.stringify({ query }),
    });
    setResults(data);
  };

  const openFullProfile = async (userId: string) => {
    const dossier = await apiRequest<CandidateDossier>(`/recruiter/candidates/${userId}`);
    setSelectedDossier(dossier);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold">Semantic Talent Search</h1>
        <p className="text-sm text-slate-500">
          Search candidates in natural language (e.g., &quot;Node React TypeScript engineer&quot;).
        </p>
        <form onSubmit={onSearch} className="mt-4 flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe your ideal candidate..."
            required
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Search
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {results.map((c) => (
          <div key={c.user_id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold">{c.full_name}</h2>
                <p className="text-xs text-slate-500">
                  {c.headline} · {c.experience_years} yrs exp
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {c.relevance_score}% Relevance
                </span>
                <button
                  onClick={() => openFullProfile(c.user_id)}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  View Full Profile
                </button>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {c.skills.map((s) => (
                <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <CandidateDossierDrawer dossier={selectedDossier} onClose={() => setSelectedDossier(null)} />
    </div>
  );
}
