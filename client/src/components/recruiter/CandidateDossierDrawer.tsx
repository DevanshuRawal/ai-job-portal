"use client";

export interface CandidateDossier {
  identity: {
    userId: string;
    fullName: string;
    email: string;
    phone: string;
    avatarUrl?: string;
    phoneVerified: boolean;
    emailVerified: boolean;
    degreeTitle: string;
    college: string;
    location: string;
    gender: string;
    dob: string;
    experienceYears: number;
  };
  preferences: {
    preferredJobType: string;
    availability: string;
    preferredLocations: string[];
  };
  skills: string[];
  education: Array<{
    level: string;
    title: string;
    instituteOrBoard: string;
    year: string;
    score: string;
  }>;
  languages: Array<{ name: string; proficiency: string }>;
  internships: Array<{ role: string; organization: string; duration: string; description: string }>;
  projects: Array<{ title: string; techStack: string; duration: string; description: string; link?: string }>;
  employment: Array<{ role: string; company: string; duration: string; description: string }>;
  accomplishments: string[];
  competitiveExams: string[];
  bio: string;
  resumeUrl: string;
  atsScore?: number | null;
  match: {
    matchScore?: number | null;
    matchedSkills: string[];
    missingSkills: string[];
    aiSummary: string;
  };
}

export function CandidateDossierDrawer({
  dossier,
  onClose,
}: {
  dossier: CandidateDossier | null;
  onClose: () => void;
}) {
  if (!dossier) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 pb-4">
          <div className="flex items-start gap-3">
            {dossier.identity.avatarUrl ? (
              <img
                src={`${(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1").replace("/api/v1", "")}${dossier.identity.avatarUrl}`}
                alt={dossier.identity.fullName}
                className="h-12 w-12 shrink-0 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-base font-bold text-indigo-700">
                {dossier.identity.fullName.charAt(0).toUpperCase()}
              </span>
            )}
            <div>
              <h2 className="text-xl font-bold text-slate-900">{dossier.identity.fullName}</h2>
            <p className="text-sm text-slate-600">
              {dossier.identity.degreeTitle || "Candidate"} {dossier.identity.college ? `· ${dossier.identity.college}` : ""}
            </p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                {dossier.identity.email}
                {dossier.identity.emailVerified && (
                  <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    Verified
                  </span>
                )}
              </span>
              {dossier.identity.phone && (
                <span className="inline-flex items-center gap-1">
                  {dossier.identity.phone}
                  {dossier.identity.phoneVerified && (
                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      Verified
                    </span>
                  )}
                </span>
              )}
              {dossier.identity.location && <span>Location: {dossier.identity.location}</span>}
            </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm">
          {typeof dossier.match.matchScore === "number" && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-900">AI Match Breakdown</span>
                <span className="rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-bold text-white">
                  {dossier.match.matchScore}% Match
                </span>
              </div>
              {dossier.match.aiSummary && (
                <p className="mt-1.5 text-xs text-indigo-800">{dossier.match.aiSummary}</p>
              )}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Career Preferences
            </h3>
            <div className="mt-2 grid gap-2 sm:grid-cols-3 text-xs">
              <div>
                <span className="text-slate-400">Job Type:</span>{" "}
                <strong className="text-slate-800">{dossier.preferences.preferredJobType}</strong>
              </div>
              <div>
                <span className="text-slate-400">Availability:</span>{" "}
                <strong className="text-slate-800">{dossier.preferences.availability}</strong>
              </div>
              <div>
                <span className="text-slate-400">Locations:</span>{" "}
                <strong className="text-slate-800">
                  {dossier.preferences.preferredLocations.join(", ") || "Flexible"}
                </strong>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Key Skills</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {dossier.skills.map((s) => (
                <span key={s} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {dossier.education.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Education</h3>
              <div className="mt-2 space-y-2">
                {dossier.education.map((edu, i) => (
                  <div key={i} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs">
                    <p className="font-semibold text-slate-900">
                      {edu.level}: {edu.title}
                    </p>
                    <p className="text-slate-600">
                      {edu.instituteOrBoard} · {edu.year} · Score: {edu.score}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {dossier.projects.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Projects</h3>
              <div className="mt-2 space-y-2">
                {dossier.projects.map((p, i) => (
                  <div key={i} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs">
                    <p className="font-semibold text-slate-900">
                      {p.title} <span className="font-normal text-slate-500">({p.duration})</span>
                    </p>
                    <p className="text-indigo-700">{p.techStack}</p>
                    <p className="mt-1 text-slate-600">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {dossier.internships.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Internships</h3>
              <div className="mt-2 space-y-2">
                {dossier.internships.map((item, i) => (
                  <div key={i} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs">
                    <p className="font-semibold text-slate-900">
                      {item.role} @ {item.organization} ({item.duration})
                    </p>
                    <p className="mt-1 text-slate-600">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {dossier.languages.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Languages</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {dossier.languages.map((l, i) => (
                  <span key={i} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs">
                    <strong>{l.name}</strong> — {l.proficiency}
                  </span>
                ))}
              </div>
            </div>
          )}

          {dossier.resumeUrl && (
            <div className="pt-2">
              <a
                href={dossier.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Open / Download Resume &rarr;
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
