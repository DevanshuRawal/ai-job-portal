export type PaymentMethod = "upi" | "card" | "bank";

export interface PlanItem {
  id: "free" | "pro-seeker" | "recruiter-pro";
  name: string;
  price: string;
  amountInr: number;
  period: string;
  badge: string;
  targetRole: "ALL" | "SEEKER" | "RECRUITER";
  description: string;
  highlight?: boolean;
  features: string[];
}

export const SUBSCRIPTION_PLANS: PlanItem[] = [
  {
    id: "free",
    name: "Starter Free",
    price: "₹0",
    amountInr: 0,
    period: "forever",
    badge: "Basic Access",
    targetRole: "ALL",
    description: "Essential tools to browse jobs, create alerts, and apply.",
    features: [
      "Unlimited job search & Tech/Non-Tech filters",
      "Up to 3 AI Resume ATS audits per month",
      "Daily Job Alerts (up to 3 saved alerts)",
      "Basic Salary & CTC range lookup",
    ],
  },
  {
    id: "pro-seeker",
    name: "Pro Job Seeker",
    price: "₹499",
    amountInr: 499,
    period: "/ month",
    badge: "Most Popular",
    targetRole: "SEEKER",
    highlight: true,
    description: "Everything you need to stand out to recruiters and crack interviews faster.",
    features: [
      "3x Profile Boost in Recruiter Talent Search",
      "Unlimited AI Resume ATS Audits & Tailored Cover Letters",
      "Unlimited AI Mock Interviews with instant score & feedback",
      "Instant Job Alerts + Priority Shortlist Notifications",
      "Deep AI Skill-Gap Roadmap for every job listing",
    ],
  },
  {
    id: "recruiter-pro",
    name: "Recruiter Premium",
    price: "₹1,999",
    amountInr: 1999,
    period: "/ month",
    badge: "For Hiring Teams",
    targetRole: "RECRUITER",
    highlight: true,
    description: "AI-powered hiring suite to source, rank, and shortlist top talent.",
    features: [
      "Unlimited Active Job Postings & Featured Company Badge",
      "AI Job Description (JD) Generator",
      "AI Candidate Match Ranking & Full Candidate Dossier Access",
      "Automated Shortlist & Interview Email Notifications",
      "Unlimited Semantic Talent Search across verified profiles",
    ],
  },
];

export function getVisiblePlansForRole(role?: string | null): PlanItem[] {
  if (role === "SEEKER") {
    return SUBSCRIPTION_PLANS.filter((p) => p.targetRole === "ALL" || p.targetRole === "SEEKER");
  }
  if (role === "RECRUITER") {
    return SUBSCRIPTION_PLANS.filter((p) => p.targetRole === "ALL" || p.targetRole === "RECRUITER");
  }
  return SUBSCRIPTION_PLANS;
}

export interface PaymentDetails {
  upiId?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  accountHolder?: string;
  referenceId?: string;
}

export function validatePaymentInput(
  method: PaymentMethod,
  details: PaymentDetails
): string | null {
  if (method === "upi") {
    const upi = (details.upiId || "").trim();
    if (!upi.includes("@") || upi.length < 5) {
      return "Please enter a valid UPI ID (e.g. name@oksbi).";
    }
    return null;
  }

  if (method === "card") {
    const digits = (details.cardNumber || "").replace(/\s+/g, "");
    const expiry = (details.expiry || "").trim();
    const cvv = (details.cvv || "").trim();
    if (!/^\d{16}$/.test(digits)) {
      return "Please enter a valid 16-digit Debit/Credit card number.";
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      return "Please enter card expiry in MM/YY format.";
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      return "Please enter a valid 3 or 4 digit CVV.";
    }
    return null;
  }

  const holder = (details.accountHolder || "").trim();
  const ref = (details.referenceId || "").trim();
  if (holder.length < 2) {
    return "Please enter the account holder name.";
  }
  if (ref.length < 6) {
    return "Please enter a valid NEFT/IMPS/UTR reference ID (min 6 characters).";
  }
  return null;
}
