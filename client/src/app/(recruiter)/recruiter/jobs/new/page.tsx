"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/services/apiClient";
import { aiService } from "@/services/aiService";

export default function NewJobPage() {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("Remote");
  const [skillsText, setSkillsText] = useState("");
  const [experienceMin, setExperienceMin] = useState(1);
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [generating, setGenerating] = useState(false);
  const router = useRouter();

  const handleGenerateJd = async () => {
    setGenerating(true);
    try {
      const skills = skillsText.split(",").map((s) => s.trim()).filter(Boolean);
      const res = await aiService.generateJd({ title: title || "Software Engineer", location, skills, experienceMin });
      setDescription(res.description);
      setRequirements(res.requirements);
    } finally {
      setGenerating(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/recruiter/jobs", {
      method: "POST",
      body: JSON.stringify({
        title,
        location,
        description,
        requirements,
        experienceMin: Number(experienceMin),
        skillsRequired: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
      }),
    });
    router.push("/recruiter/dashboard");
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Post New Job</h1>
        <button
          type="button"
          onClick={handleGenerateJd}
          disabled={generating}
          className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
        >
          {generating ? "Generating..." : "AI Generate JD"}
        </button>
      </div>

      <form onSubmit={onSubmit} className="mt-4 space-y-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Job Title (e.g. Senior Backend Engineer)"
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min="0"
            step="0.5"
            value={experienceMin}
            onChange={(e) => setExperienceMin(Number(e.target.value))}
            placeholder="Min Experience (Years)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <input
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="Required Skills (comma-separated, e.g. Node.js, TypeScript, PostgreSQL)"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <textarea
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Job Description..."
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <textarea
          rows={3}
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Requirements..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
          Publish Job
        </button>
      </form>
    </div>
  );
}
