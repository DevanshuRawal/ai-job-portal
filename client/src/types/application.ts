export interface Application {
  id: string;
  jobId: string;
  seekerId: string;
  status: string;
  matchScore?: number | null;
  matchedSkills: string[];
  missingSkills: string[];
  aiSummary: string;
  recruiterNotes?: string;
  createdAt: string;
  job?: {
    id: string;
    title: string;
    location: string;
    company?: { name: string };
  };
  seeker?: {
    id: string;
    fullName: string;
    email: string;
    headline: string;
    experienceYears: number;
  };
}
