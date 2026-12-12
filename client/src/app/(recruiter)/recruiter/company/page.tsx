"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/apiClient";

export default function RecruiterCompanyPage() {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    apiRequest<{ name: string; website: string; industry: string; description: string } | null>(
      "/recruiter/company"
    ).then((c) => {
      if (c) {
        setName(c.name || "");
        setWebsite(c.website || "");
        setIndustry(c.industry || "");
        setDescription(c.description || "");
      }
    });
  }, []);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    await apiRequest("/recruiter/company", {
      method: "POST",
      body: JSON.stringify({ name, website, industry, description }),
    });
    setMsg("Company profile saved!");
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">Company Profile</h1>
      {msg && <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{msg}</div>}
      <form onSubmit={onSave} className="mt-4 space-y-4">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Company Name"
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="Industry (e.g. FinTech)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="Website URL"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="About the company..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
          Save Company
        </button>
      </form>
    </div>
  );
}
