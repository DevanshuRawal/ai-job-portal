import { describe, expect, it } from "vitest";
import { aiClient } from "../../src/integrations/aiClient";

describe("aiClient match & fallback (Unit)", () => {
  it("computes match score and missing skills accurately", async () => {
    const result = await aiClient.matchCandidate({
      candidate_skills: ["Node.js", "TypeScript"],
      candidate_text: "Built Express APIs",
      candidate_experience_years: 2,
      job_title: "Backend Engineer",
      job_skills: ["Node.js", "TypeScript", "Docker"],
      job_description: "Node.js + Docker backend",
      job_experience_min: 1,
    });

    expect(result.match_score).toBeGreaterThanOrEqual(60);
    expect(result.matched_skills).toContain("Node.js");
    expect(result.missing_skills).toContain("Docker");
  });
});
