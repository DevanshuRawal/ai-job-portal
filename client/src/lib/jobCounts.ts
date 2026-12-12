export interface JobFilterSpec {
  query?: string;
  workMode?: string;
  maxExperience?: number;
}

export interface CountableJob {
  title: string;
  description?: string;
  location?: string;
  workMode?: string;
  experienceMin?: number;
  skillsRequired?: string[];
  company?: { name?: string | null } | null;
}

export function filterMatchingJobs<T extends CountableJob>(jobs: T[], spec: JobFilterSpec): T[] {
  return jobs.filter((job) => {
    if (spec.workMode) {
      const target = spec.workMode.toLowerCase();
      const modeOrLoc = (job.workMode || job.location || "").toLowerCase();
      if (!modeOrLoc.includes(target)) {
        return false;
      }
    }
    if (typeof spec.maxExperience === "number") {
      if ((job.experienceMin ?? 0) > spec.maxExperience) {
        return false;
      }
    }
    if (spec.query) {
      const q = spec.query.toLowerCase();
      const inTitle = (job.title || "").toLowerCase().includes(q);
      const inDesc = (job.description || "").toLowerCase().includes(q);
      const inSkills = (job.skillsRequired || []).some((s) =>
        s.toLowerCase().includes(q)
      );
      if (!inTitle && !inDesc && !inSkills) {
        return false;
      }
    }
    return true;
  });
}

export function countMatchingJobs(jobs: CountableJob[], spec: JobFilterSpec): number {
  return filterMatchingJobs(jobs, spec).length;
}

export function getMatchingCompanyNames(
  jobs: CountableJob[],
  spec: JobFilterSpec,
  limit = 3
): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const job of filterMatchingJobs(jobs, spec)) {
    const name = job.company?.name?.trim();
    if (name && !seen.has(name)) {
      seen.add(name);
      names.push(name);
      if (names.length >= limit) break;
    }
  }
  return names;
}

export function buildFilterHref(spec: JobFilterSpec): string {
  if (spec.workMode) {
    return `/jobs?workMode=${encodeURIComponent(spec.workMode)}`;
  }
  if (typeof spec.maxExperience === "number") {
    return `/jobs?maxExperience=${spec.maxExperience}`;
  }
  if (spec.query) {
    return `/jobs?keyword=${encodeURIComponent(spec.query)}`;
  }
  return "/jobs";
}
