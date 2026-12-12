import { apiRequest } from "./apiClient";

export const aiService = {
  async uploadResumePdf(file: File) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
    const token = typeof window !== "undefined" ? localStorage.getItem("ajp_token") : null;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${apiUrl}/seeker/resume/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const json = await res.json().catch(() => ({ success: false, message: "Upload failed" }));
    if (!res.ok || !json.success) {
      throw new Error(json.message || "PDF upload failed");
    }
    return json.data as {
      atsScore: number;
      skills: string[];
      parsedResume: { summary?: string; experience_years?: number };
      atsFeedback: {
        strengths?: string[];
        missing_keywords?: string[];
        formatting_tips?: string[];
      };
    };
  },
  analyzeResume(resumeText: string) {
    return apiRequest<{
      atsScore: number;
      skills: string[];
      parsedResume: { summary?: string; experience_years?: number };
      atsFeedback: {
        strengths?: string[];
        missing_keywords?: string[];
        formatting_tips?: string[];
      };
    }>("/seeker/resume/analyze", {
      method: "POST",
      body: JSON.stringify({ resumeText }),
    });
  },
  generateJd(payload: { title: string; company?: string; location?: string; skills: string[]; experienceMin?: number }) {
    return apiRequest<{ description: string; requirements: string }>("/recruiter/ai/generate-jd", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  coverLetter(payload: { jobTitle: string; company: string; jobDescription?: string }) {
    return apiRequest<{ cover_letter: string }>("/seeker/ai/cover-letter", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  interviewPrep(payload: { jobTitle: string; skills: string[] }) {
    return apiRequest<{
      questions: Array<{ question: string; focus_area: string; sample_tip: string }>;
    }>("/seeker/ai/interview-prep", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
