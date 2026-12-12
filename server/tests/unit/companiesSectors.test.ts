import { describe, it, expect } from "vitest";
import { portalReference } from "../../../client/src/data/portalReference";
import { TOP_COMPANIES } from "../../../client/src/data/companiesData";

describe("Companies Explorer sectors coverage", () => {
  it("covers every sector in topCompaniesHiringNow with 5 to 10 vacancies", () => {
    for (const bucket of portalReference.topCompaniesHiringNow) {
      const matching = TOP_COMPANIES.filter((c) => c.sector === bucket.sector);
      expect(matching.length).toBeGreaterThanOrEqual(1);
      for (const company of matching) {
        expect(company.openJobs).toBeGreaterThanOrEqual(5);
        expect(company.openJobs).toBeLessThanOrEqual(10);
      }
    }
  });
});
