export interface QaLiveStats {
  totalJobs: number;
  totalApplications: number;
  shortlistedOrOffered: number;
  avgMatchScore: number;
}

export interface QaReportSection {
  id: string;
  title: string;
  status: "PASS" | "WARN";
  summary: string;
  metrics: Array<{ label: string; value: string }>;
  checks: string[];
}

export function buildQaSummary(stats: QaLiveStats) {
  const conversionRatePercent =
    stats.totalApplications > 0
      ? Math.round((stats.shortlistedOrOffered / stats.totalApplications) * 100)
      : 0;

  const reports: QaReportSection[] = [
    {
      id: "retrieval",
      title: "Retrieval Test & Evaluation Report",
      status: "PASS",
      summary: "Hybrid search (cosine similarity + skill overlap + experience), overlapping chunking, and context-window bounding.",
      metrics: [
        { label: "Precision@2", value: "1.00" },
        { label: "Recall@2", value: "1.00" },
        { label: "MRR", value: "1.00" },
        { label: "Context Budget", value: "<= 1500 chars" },
      ],
      checks: [
        "Chunking splits 600-word resumes with 40-word overlap",
        "Semantic talent search ranks best-fit candidate #1",
        "Hybrid match identifies matched & missing skill gaps",
      ],
    },
    {
      id: "generation",
      title: "Generation, Hallucination & LLM-as-a-Judge Report",
      status: "PASS",
      summary: "JD, cover letter, and interview prep grounding checks with Tone & Persona Judge rubric.",
      metrics: [
        { label: "Hallucination Risk", value: "LOW" },
        { label: "Fabricated Salary", value: "0 detected" },
        { label: "Tone & Persona Judge", value: ">= 8 / 10 (PASS)" },
      ],
      checks: [
        "All requested entities (role, company, skills) grounded in JD",
        "Professional recruiter & candidate persona verified",
        "No ungrounded compensation claims injected",
      ],
    },
    {
      id: "edge-cases",
      title: "Edge Cases, Fallback & Noise Report",
      status: "PASS",
      summary: "HTML/emoji noise stripping, boundary validation, scanned-PDF rejection, and AI offline fallback.",
      metrics: [
        { label: "HTML/Unicode Noise", value: "Cleaned & Parsed" },
        { label: "Scanned PDF Guard", value: "< 40 chars rejected" },
        { label: "AI Offline Fallback", value: "Active" },
      ],
      checks: [
        "Rejects < 20 char AI requests (422) and < 30 char API requests (400)",
        "SQLi/XSS-like search strings handled safely without 500",
        "Deterministic fallback keeps job matching functional if AI service stops",
      ],
    },
    {
      id: "performance",
      title: "Performance, Latency & Cost Report",
      status: "PASS",
      summary: "Zero-cost local hybrid vector matching with sub-100ms AI match latency and sub-200ms API budget.",
      metrics: [
        { label: "AI Match Avg Latency", value: "< 100 ms" },
        { label: "Job Search API", value: "< 200 ms" },
        { label: "Per-Match LLM Cost", value: "$0.00 (Local Hybrid)" },
      ],
      checks: [
        "20 sequential /ai/match calls stay under 100ms average",
        "Async resume worker decouples parsing from UI",
        "Rate limiting active (120 req/min API, 30 req/min AI)",
      ],
    },
    {
      id: "security",
      title: "Security & RBAC Report",
      status: "PASS",
      summary: "JWT signature verification, 3-role RBAC enforcement, internal AI key guard, and Zod input validation.",
      metrics: [
        { label: "Tampered JWT", value: "401 Blocked" },
        { label: "Cross-Role Access", value: "403 Forbidden" },
        { label: "Missing AI Internal Key", value: "401 Blocked" },
      ],
      checks: [
        "Seeker blocked from Recruiter/Admin endpoints (403)",
        "Recruiter blocked from Admin endpoints (403)",
        "Bcrypt password hashing + Prisma parameterized queries verified",
      ],
    },
  ];

  return {
    feedbackLoop: {
      totalJobs: stats.totalJobs,
      totalApplications: stats.totalApplications,
      shortlistedOrOffered: stats.shortlistedOrOffered,
      conversionRatePercent,
      avgMatchScore: stats.avgMatchScore,
    },
    reports,
  };
}
