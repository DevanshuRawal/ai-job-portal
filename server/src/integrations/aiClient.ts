import { env } from "../config/env";
import { logger } from "../utils/logger";

async function postAi<T>(path: string, body: unknown): Promise<T | null> {
  try {
    const res = await fetch(`${env.AI_SERVICE_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-key": env.AI_INTERNAL_API_KEY,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      logger.warn(`AI service ${path} returned ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    logger.warn(`AI service unavailable at ${env.AI_SERVICE_URL}${path}; using fallback`);
    return null;
  }
}

export interface AiMatchResponse {
  match_score: number;
  vector_similarity: number;
  matched_skills: string[];
  missing_skills: string[];
  ai_summary: string;
}

export interface AiAtsResponse {
  ats_score: number;
  word_count: number;
  detected_skills: string[];
  missing_keywords: string[];
  strengths: string[];
  formatting_tips: string[];
}

export interface AiParsedResumeResponse {
  skills: string[];
  experience_years: number;
  education: string[];
  summary: string;
  embedding: number[];
}

export const aiClient = {
  async parseResume(text: string): Promise<AiParsedResumeResponse> {
    const remote = await postAi<AiParsedResumeResponse>("/ai/parse-resume", { text });
    if (remote) return remote;
    return {
      skills: [],
      experience_years: 0,
      education: [],
      summary: text.slice(0, 240),
      embedding: [],
    };
  },

  async parseResumePdf(fileBuffer: Buffer, filename: string): Promise<AiParsedResumeResponse> {
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(fileBuffer)], { type: "application/pdf" }), filename);
    const res = await fetch(`${env.AI_SERVICE_URL}/ai/parse-resume-pdf`, {
      method: "POST",
      headers: {
        "x-internal-key": env.AI_INTERNAL_API_KEY,
      },
      body: form,
    });
    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { detail?: string };
      throw new Error(errJson.detail || `PDF parsing failed (${res.status})`);
    }
    return (await res.json()) as AiParsedResumeResponse;
  },

  async atsScore(text: string): Promise<AiAtsResponse> {
    const remote = await postAi<AiAtsResponse>("/ai/ats-score", { text });
    if (remote) return remote;
    const words = text.trim().split(/\s+/).length;
    return {
      ats_score: Math.min(90, 40 + Math.min(40, Math.floor(words / 5))),
      word_count: words,
      detected_skills: [],
      missing_keywords: ["Git", "REST API", "SQL"],
      strengths: ["Resume text received."],
      formatting_tips: ["Start the Python ai-service on port 8000 for full NLP/ATS analysis."],
    };
  },

  async matchCandidate(payload: {
    candidate_skills: string[];
    candidate_text: string;
    candidate_experience_years: number;
    job_title: string;
    job_skills: string[];
    job_description: string;
    job_experience_min: number;
  }): Promise<AiMatchResponse> {
    const remote = await postAi<AiMatchResponse>("/ai/match", payload);
    if (remote) return remote;

    const candSet = new Set(payload.candidate_skills.map((s) => s.toLowerCase()));
    const matched = payload.job_skills.filter(
      (s) => candSet.has(s.toLowerCase()) || payload.candidate_text.toLowerCase().includes(s.toLowerCase())
    );
    const missing = payload.job_skills.filter((s) => !matched.includes(s));
    const score = payload.job_skills.length
      ? Math.round((matched.length / payload.job_skills.length) * 100)
      : 70;
    return {
      match_score: payload.candidate_skills.length || payload.candidate_text ? score : 0,
      vector_similarity: score / 100,
      matched_skills: matched,
      missing_skills: missing,
      ai_summary: missing.length
        ? `${score}% match (${matched.length}/${payload.job_skills.length} skills). Missing: ${missing.join(", ")}.`
        : `Strong match (${score}%): all required skills present.`,
    };
  },

  async generateJd(payload: {
    title: string;
    company?: string;
    location?: string;
    skills: string[];
    experience_min?: number;
  }) {
    const remote = await postAi<{ description: string; requirements: string }>("/ai/generate-jd", payload);
    if (remote) return remote;
    return {
      description: `${payload.company || "Our team"} is hiring a ${payload.title} (${payload.location || "Remote"}) skilled in ${payload.skills.join(", ") || "software engineering"}.`,
      requirements: `Hands-on experience with ${payload.skills.join(", ") || "modern tech stack"}.`,
    };
  },

  async coverLetter(payload: {
    candidate_name: string;
    candidate_skills: string[];
    job_title: string;
    company: string;
    job_description?: string;
  }) {
    const remote = await postAi<{ cover_letter: string }>("/ai/cover-letter", payload);
    if (remote) return remote;
    return {
      cover_letter: `Dear ${payload.company} Hiring Team,\n\nI am excited to apply for ${payload.job_title}. My skills include ${payload.candidate_skills.join(", ")}.\n\nSincerely,\n${payload.candidate_name}`,
    };
  },

  async interviewPrep(payload: { job_title: string; skills: string[] }) {
    const remote = await postAi<{
      questions: Array<{ question: string; focus_area: string; sample_tip: string }>;
    }>("/ai/interview-prep", payload);
    if (remote) return remote;
    return {
      questions: [
        {
          question: `Describe a key project you built for a ${payload.job_title} role.`,
          focus_area: "Architecture & Impact",
          sample_tip: "Share measurable outcomes and trade-offs.",
        },
      ],
    };
  },

  async talentSearch(payload: {
    query: string;
    candidates: Array<{
      user_id: string;
      full_name: string;
      headline: string;
      skills: string[];
      experience_years: number;
      resume_text: string;
    }>;
  }) {
    const remote = await postAi<
      Array<{
        user_id: string;
        full_name: string;
        headline: string;
        relevance_score: number;
        matched_terms: string[];
        skills: string[];
        experience_years: number;
      }>
    >("/ai/talent-search", payload);
    if (remote) return remote;

    const terms = payload.query.toLowerCase().split(/\s+/).filter(Boolean);
    return payload.candidates
      .map((c) => {
        const blob = `${c.headline} ${c.skills.join(" ")} ${c.resume_text}`.toLowerCase();
        const matched = terms.filter((t) => blob.includes(t));
        const relevance_score = terms.length ? Math.round((matched.length / terms.length) * 100) : 0;
        return { ...c, relevance_score, matched_terms: matched };
      })
      .sort((a, b) => b.relevance_score - a.relevance_score);
  },
};
