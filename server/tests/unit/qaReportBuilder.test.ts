import { describe, expect, it } from "vitest";
import { buildQaSummary } from "../../src/modules/admin/qaReports.service";

describe("qaReports.service (Unit)", () => {
  it("computes live feedback loop conversion and returns all 5 report sections", () => {
    const summary = buildQaSummary({
      totalJobs: 4,
      totalApplications: 10,
      shortlistedOrOffered: 4,
      avgMatchScore: 78,
    });

    expect(summary.feedbackLoop.conversionRatePercent).toBe(40);
    expect(summary.reports).toHaveLength(5);
    expect(summary.reports.map((r) => r.id)).toEqual([
      "retrieval",
      "generation",
      "edge-cases",
      "performance",
      "security",
    ]);
  });
});
