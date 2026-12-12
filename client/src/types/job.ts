export interface MatchInfo {
  match_score: number;
  vector_similarity: number;
  matched_skills: string[];
  missing_skills: string[];
  ai_summary: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requirements?: string;
  skillsRequired: string[];
  experienceMin: number;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  location: string;
  jobType: string;
  status: string;
  company?: {
    id: string;
    name: string;
    industry?: string;
    sizeLabel?: string;
  };
  match?: MatchInfo | null;
  _count?: {
    applications: number;
  };
}
