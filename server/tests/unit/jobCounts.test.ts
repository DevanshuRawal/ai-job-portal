import { describe, it, expect } from "vitest";
import {
  countMatchingJobs,
  buildFilterHref,
  getMatchingCompanyNames,
  type JobFilterSpec,
} from "../../../client/src/lib/jobCounts";

const SAMPLE_JOBS = [
  {
    id: "1",
    title: "Full Stack Engineer",
    description: "Build React and Node.js apps",
    workMode: "Remote",
    experienceMin: 0,
    skillsRequired: ["React", "Node.js"],
    company: { name: "FinStack Labs" },
  },
  {
    id: "2",
    title: "HR Specialist",
    description: "Manage talent acquisition",
    workMode: "Onsite",
    experienceMin: 1,
    skillsRequired: ["Recruiting", "HRIS"],
    company: { name: "GrowthPulse Media" },
  },
  {
    id: "3",
    title: "Data Analyst",
    description: "SQL and Python analytics",
    workMode: "Remote",
    experienceMin: 0,
    skillsRequired: ["SQL", "Python"],
    company: { name: "CloudNova" },
  },
];

describe("jobCounts (exact 1-to-1 homepage count & /jobs filter)", () => {
  it("counts jobs matching workMode", () => {
    expect(countMatchingJobs(SAMPLE_JOBS, { workMode: "Remote" })).toBe(2);
    expect(countMatchingJobs(SAMPLE_JOBS, { workMode: "Onsite" })).toBe(1);
  });

  it("counts jobs matching maxExperience", () => {
    expect(countMatchingJobs(SAMPLE_JOBS, { maxExperience: 0 })).toBe(2);
    expect(countMatchingJobs(SAMPLE_JOBS, { maxExperience: 1 })).toBe(3);
  });

  it("counts jobs matching keyword in title, description, or skills", () => {
    expect(countMatchingJobs(SAMPLE_JOBS, { query: "React" })).toBe(1);
    expect(countMatchingJobs(SAMPLE_JOBS, { query: "HR" })).toBe(1);
    expect(countMatchingJobs(SAMPLE_JOBS, { query: "Analyst" })).toBe(1);
  });

  it("builds exact /jobs query URLs matching the filter spec", () => {
    const specs: JobFilterSpec[] = [
      { workMode: "Remote" },
      { maxExperience: 0 },
      { query: "Full Stack" },
    ];
    expect(buildFilterHref(specs[0])).toBe("/jobs?workMode=Remote");
    expect(buildFilterHref(specs[1])).toBe("/jobs?maxExperience=0");
    expect(buildFilterHref(specs[2])).toBe("/jobs?keyword=Full%20Stack");
  });

  it("extracts unique hiring company names for a sector filter", () => {
    expect(getMatchingCompanyNames(SAMPLE_JOBS, { workMode: "Remote" })).toEqual([
      "FinStack Labs",
      "CloudNova",
    ]);
    expect(getMatchingCompanyNames(SAMPLE_JOBS, { query: "HR" })).toEqual([
      "GrowthPulse Media",
    ]);
  });
});
