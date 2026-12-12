export interface EducationRow {
  level: string;
  title: string;
  instituteOrBoard: string;
  year: string;
  score: string;
}

export interface LanguageItem {
  name: string;
  proficiency: string;
}

export interface InternshipItem {
  role: string;
  organization: string;
  duration: string;
  description: string;
}

export interface ProjectItem {
  title: string;
  techStack: string;
  duration: string;
  description: string;
  link?: string;
}

export interface EmploymentItem {
  role: string;
  company: string;
  duration: string;
  description: string;
}

export interface MissingBooster {
  id: string;
  label: string;
  boostPercent: number;
  targetSection: string;
}

export interface ProfileCompletenessInput {
  fullName?: string;
  degreeTitle?: string;
  phone?: string;
  email?: string;
  skills?: string[];
  education?: EducationRow[];
  preferredJobType?: string;
  languages?: LanguageItem[];
  bio?: string;
  resumeUrl?: string;
  resumeText?: string;
  internships?: InternshipItem[];
  projects?: ProjectItem[];
  accomplishments?: string[];
  competitiveExams?: string[];
  employment?: EmploymentItem[];
}

export function calculateProfileCompleteness(profile: ProfileCompletenessInput) {
  let score = 0;
  const missingBoosters: MissingBooster[] = [];

  if (profile.fullName && profile.degreeTitle && profile.phone && profile.email) {
    score += 20;
  } else {
    missingBoosters.push({
      id: "identity",
      label: "Complete identity & phone",
      boostPercent: 10,
      targetSection: "section-identity",
    });
  }

  if (profile.skills && profile.skills.length > 0) score += 15;
  else {
    missingBoosters.push({
      id: "skills",
      label: "Add key skills",
      boostPercent: 10,
      targetSection: "section-skills",
    });
  }

  if (profile.education && profile.education.length > 0) score += 15;
  else {
    missingBoosters.push({
      id: "education",
      label: "Add education details",
      boostPercent: 10,
      targetSection: "section-education",
    });
  }

  if (profile.preferredJobType) score += 8;
  if (profile.languages && profile.languages.length > 0) score += 7;
  if (profile.bio && profile.bio.trim().length > 0) score += 7;
  if ((profile.resumeUrl && profile.resumeUrl.trim()) || (profile.resumeText && profile.resumeText.trim())) {
    score += 10;
  } else {
    missingBoosters.push({
      id: "resume",
      label: "Upload your resume",
      boostPercent: 10,
      targetSection: "section-resume",
    });
  }

  if (profile.projects && profile.projects.length > 0) score += 7;
  else {
    missingBoosters.push({
      id: "projects",
      label: "Add project",
      boostPercent: 7,
      targetSection: "section-projects",
    });
  }

  if (profile.competitiveExams && profile.competitiveExams.length > 0) score += 6;
  else {
    missingBoosters.push({
      id: "competitive-exams",
      label: "Add competitive exam",
      boostPercent: 6,
      targetSection: "section-exams",
    });
  }

  if (profile.accomplishments && profile.accomplishments.length > 0) score += 5;
  else {
    missingBoosters.push({
      id: "accomplishments",
      label: "Add achievements",
      boostPercent: 5,
      targetSection: "section-accomplishments",
    });
  }

  return {
    completeness: Math.min(100, score),
    missingBoosters,
  };
}

export function buildRecruiterCandidateDossier(
  candidate: {
    userId: string;
    fullName: string;
    email: string;
    phone?: string;
    avatarUrl?: string;
    phoneVerified?: boolean;
    emailVerified?: boolean;
    degreeTitle?: string;
    college?: string;
    location?: string;
    gender?: string;
    dob?: string;
    experienceYears?: number;
    skills?: string[];
    education?: EducationRow[];
    projects?: ProjectItem[];
    internships?: InternshipItem[];
    languages?: LanguageItem[];
    accomplishments?: string[];
    competitiveExams?: string[];
    employment?: EmploymentItem[];
    preferredJobType?: string;
    availability?: string;
    preferredLocations?: string[];
    bio?: string;
    resumeUrl?: string;
    atsScore?: number | null;
  },
  match?: {
    matchScore?: number | null;
    matchedSkills?: string[];
    missingSkills?: string[];
    aiSummary?: string;
  }
) {
  return {
    identity: {
      userId: candidate.userId,
      fullName: candidate.fullName,
      email: candidate.email,
      phone: candidate.phone || "",
      avatarUrl: candidate.avatarUrl || "",
      phoneVerified: candidate.phoneVerified ?? true,
      emailVerified: candidate.emailVerified ?? true,
      degreeTitle: candidate.degreeTitle || "",
      college: candidate.college || "",
      location: candidate.location || "",
      gender: candidate.gender || "",
      dob: candidate.dob || "",
      experienceYears: candidate.experienceYears ?? 0,
    },
    preferences: {
      preferredJobType: candidate.preferredJobType || "Jobs",
      availability: candidate.availability || "15 Days or less",
      preferredLocations: candidate.preferredLocations || [],
    },
    skills: candidate.skills || [],
    education: candidate.education || [],
    languages: candidate.languages || [],
    internships: candidate.internships || [],
    projects: candidate.projects || [],
    employment: candidate.employment || [],
    accomplishments: candidate.accomplishments || [],
    competitiveExams: candidate.competitiveExams || [],
    bio: candidate.bio || "",
    resumeUrl: candidate.resumeUrl || "",
    atsScore: candidate.atsScore ?? null,
    match: {
      matchScore: match?.matchScore ?? null,
      matchedSkills: match?.matchedSkills ?? [],
      missingSkills: match?.missingSkills ?? [],
      aiSummary: match?.aiSummary ?? "",
    },
  };
}
