import { describe, it, expect } from "vitest";
import {
  getVisiblePlansForRole,
  validatePaymentInput,
} from "../../../client/src/lib/subscriptions";

describe("Subscriptions role filtering & payment validation", () => {
  it("shows only Starter Free and Pro Job Seeker to SEEKER", () => {
    const ids = getVisiblePlansForRole("SEEKER").map((p) => p.id);
    expect(ids).toEqual(["free", "pro-seeker"]);
  });

  it("shows only Starter Free and Recruiter Premium to RECRUITER", () => {
    const ids = getVisiblePlansForRole("RECRUITER").map((p) => p.id);
    expect(ids).toEqual(["free", "recruiter-pro"]);
  });

  it("shows all plans to ADMIN or guest", () => {
    expect(getVisiblePlansForRole("ADMIN").map((p) => p.id)).toEqual([
      "free",
      "pro-seeker",
      "recruiter-pro",
    ]);
    expect(getVisiblePlansForRole(null).map((p) => p.id)).toEqual([
      "free",
      "pro-seeker",
      "recruiter-pro",
    ]);
  });

  it("validates UPI, Card, and Bank Transfer payment inputs", () => {
    expect(validatePaymentInput("upi", { upiId: "aarav@oksbi" })).toBeNull();
    expect(validatePaymentInput("upi", { upiId: "invalid" })).toBeTruthy();

    expect(
      validatePaymentInput("card", {
        cardNumber: "4111222233334444",
        expiry: "12/28",
        cvv: "123",
      })
    ).toBeNull();
    expect(
      validatePaymentInput("card", {
        cardNumber: "123",
        expiry: "12/28",
        cvv: "123",
      })
    ).toBeTruthy();

    expect(
      validatePaymentInput("bank", {
        accountHolder: "Aarav Mehta",
        referenceId: "UTR99887766",
      })
    ).toBeNull();
    expect(
      validatePaymentInput("bank", { accountHolder: "", referenceId: "12" })
    ).toBeTruthy();
  });
});
