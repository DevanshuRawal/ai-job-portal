import { describe, it, expect, afterAll } from "vitest";
import { PrismaClient } from "@prisma/client";
import { portalReference } from "../../../client/src/data/portalReference";
import { countMatchingJobs } from "../../../client/src/lib/jobCounts";

const prisma = new PrismaClient();

describe("Seeded vacancies coverage (500+ total, all fields & companies)", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("has at least 500 active approved jobs and >= 5 matching jobs per homepage category", async () => {
    const dbJobs = await prisma.job.findMany({
      where: { status: "ACTIVE", moderationStatus: "APPROVED" },
    });
    const companyCount = await prisma.company.count();

    expect(companyCount).toBeGreaterThanOrEqual(500);
    expect(dbJobs.length).toBeGreaterThanOrEqual(500);

    const jobs = dbJobs.map((j) => ({
      title: j.title,
      description: j.description,
      location: j.location,
      experienceMin: j.experienceMin,
      skillsRequired: JSON.parse(j.skillsRequired || "[]") as string[],
    }));

    const allSpecs = [
      ...portalReference.trendingToday.map((t) => ({ name: `trending:${t.category}`, spec: t })),
      ...portalReference.topCompaniesHiringNow.map((c) => ({ name: `sector:${c.sector}`, spec: c })),
      ...portalReference.jobsByRole.map((r) => ({ name: `role:${r.role}`, spec: r })),
    ];

    const failures: string[] = [];
    for (const { name, spec } of allSpecs) {
      const count = countMatchingJobs(jobs, spec);
      if (count < 5) {
        failures.push(`${name}=${count}`);
      }
    }

    expect(failures).toEqual([]);
  });

  it("has both Fresher (0 yr) and Experienced jobs across major Pan-India cities", async () => {
    const panIndiaCities = [
      "Bengaluru",
      "Delhi",
      "Mumbai",
      "Hyderabad",
      "Pune",
      "Chennai",
      "Kolkata",
      "Ahmedabad",
      "Jaipur",
      "Noida",
      "Gurugram",
      "Chandigarh",
      "Indore",
      "Lucknow",
      "Kochi",
      "Surat",
      "Nagpur",
      "Remote",
    ];

    const dbJobs = await prisma.job.findMany({
      where: { status: "ACTIVE", moderationStatus: "APPROVED" },
      select: { location: true, experienceMin: true },
    });

    const missing: string[] = [];
    for (const city of panIndiaCities) {
      const cityJobs = dbJobs.filter((j) =>
        j.location.toLowerCase().includes(city.toLowerCase())
      );
      const hasFresher = cityJobs.some((j) => j.experienceMin === 0);
      const hasExp = cityJobs.some((j) => j.experienceMin > 0);
      if (!hasFresher || !hasExp) {
        missing.push(`${city}(fresher=${hasFresher},exp=${hasExp})`);
      }
    }

    expect(missing).toEqual([]);
  });

  it("has extra Fresher jobs, all experience brackets, and all work modes (Remote, Hybrid, Onsite)", async () => {
    const dbJobs = await prisma.job.findMany({
      where: { status: "ACTIVE", moderationStatus: "APPROVED" },
      select: { location: true, experienceMin: true },
    });

    const fresherCount = dbJobs.filter((j) => j.experienceMin === 0).length;
    const midCount = dbJobs.filter((j) => j.experienceMin >= 1 && j.experienceMin <= 2).length;
    const seniorCount = dbJobs.filter((j) => j.experienceMin >= 3).length;

    expect(fresherCount).toBeGreaterThanOrEqual(150);
    expect(midCount).toBeGreaterThanOrEqual(100);
    expect(seniorCount).toBeGreaterThanOrEqual(50);

    for (const mode of ["Remote", "Hybrid", "Onsite"]) {
      const count = dbJobs.filter((j) =>
        j.location.toLowerCase().includes(mode.toLowerCase())
      ).length;
      expect(count).toBeGreaterThanOrEqual(50);
    }
  });

  it("matches suggested Job Roles like Software Engineer in Jaipur with >= 6 LPA", async () => {
    const matches = await prisma.job.findMany({
      where: {
        status: "ACTIVE",
        moderationStatus: "APPROVED",
        location: { contains: "Jaipur" },
        salaryMax: { gte: 600000 },
        OR: [
          { title: { contains: "Software Engineer" } },
          { description: { contains: "Software Engineer" } },
        ],
      },
    });
    expect(matches.length).toBeGreaterThanOrEqual(1);
  });
});
