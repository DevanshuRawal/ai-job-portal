export type UserRole = "SEEKER" | "RECRUITER" | "ADMIN";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
}

export interface SeekerProfile {
  headline: string;
  bio: string;
  location: string;
  experienceYears: number;
  skills: string[];
  resumeUrl: string;
  resumeText?: string;
  atsScore?: number | null;
  atsFeedback?: {
    strengths?: string[];
    missing_keywords?: string[];
    formatting_tips?: string[];
  };
}
