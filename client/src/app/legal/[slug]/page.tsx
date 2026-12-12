import Link from "next/link";
import { notFound } from "next/navigation";

interface LegalSection {
  heading: string;
  body: string;
}

interface LegalDocument {
  title: string;
  badge: string;
  updated: string;
  summary: string;
  sections: LegalSection[];
}

const LEGAL_DOCS: Record<string, LegalDocument> = {
  "privacy-policy": {
    title: "Privacy Policy",
    badge: "Legal & Governance",
    updated: "December 2026",
    summary:
      "How TalentPulse AI collects, processes, and protects candidate resumes, recruiter profiles, and AI matching telemetry.",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "We collect account details (name, email, role), seeker profile fields (education, skills, projects, uploaded PDF resumes), and application activity needed to power job matching and recruiter workflows.",
      },
      {
        heading: "2. AI Resume Parsing & Matching",
        body: "Uploaded resumes are parsed solely to extract structured skills, compute ATS feedback, and generate match scores against active job descriptions. TalentPulse AI does not sell candidate data to third-party data brokers.",
      },
      {
        heading: "3. Data Security & Retention",
        body: "Passwords are protected with cryptographic hashing and JWT-authenticated role guards. You may update or delete your profile data anytime from My Profile.",
      },
    ],
  },
  "terms-and-conditions": {
    title: "Terms & Conditions",
    badge: "Legal & Governance",
    updated: "December 2026",
    summary:
      "Platform rules governing Job Seekers, Recruiters, and Employers using TalentPulse AI.",
    sections: [
      {
        heading: "1. Authentic Profiles & Job Postings",
        body: "Candidates must provide truthful education, experience, and skill details. Recruiters and companies must only post genuine, active job vacancies with accurate compensation and location terms.",
      },
      {
        heading: "2. Zero-Fee Job Application Policy",
        body: "Applying to jobs on TalentPulse AI is free for candidates. Employers are strictly prohibited from charging registration, training, or interview fees to applicants.",
      },
      {
        heading: "3. Acceptable Use & AI Tools",
        body: "Automated scraping, spam applications, or misuse of AI Interview, Resume Tailor, or Salary Estimator endpoints may result in immediate account suspension by Platform Admins.",
      },
    ],
  },
  "fraud-alert": {
    title: "Fraud Alert & Safety Guidelines",
    badge: "Trust & Safety",
    updated: "December 2026",
    summary:
      "Protect yourself against fake job offers, impersonation scams, and unauthorized fee requests.",
    sections: [
      {
        heading: "1. Never Pay for Interviews or Job Offers",
        body: "TalentPulse AI and verified hiring companies will never ask candidates for money, security deposits, UPI transfers, or bank OTPs to schedule an interview or release an offer letter.",
      },
      {
        heading: "2. Verify Official Recruiter Communications",
        body: "Always verify that interview invites come from official company domains and cross-check job status inside your Applications & ATS tracker on TalentPulse AI.",
      },
      {
        heading: "3. Report Suspicious Listings",
        body: "If any recruiter requests payment, sensitive financial documents, or off-platform personal data before an official offer, report the listing immediately to Platform Admin moderation.",
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(LEGAL_DOCS).map((slug) => ({ slug }));
}

export default async function LegalDocumentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = LEGAL_DOCS[slug];

  if (!doc) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
          {doc.badge} · Updated {doc.updated}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900">{doc.title}</h1>
        <p className="mt-2 text-sm text-slate-600">{doc.summary}</p>

        <div className="mt-6 space-y-5 border-t border-slate-100 pt-6">
          {doc.sections.map((sec) => (
            <section key={sec.heading} className="space-y-1.5">
              <h2 className="text-base font-bold text-slate-900">{sec.heading}</h2>
              <p className="text-sm leading-relaxed text-slate-600">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 text-xs">
          <div className="flex flex-wrap gap-2">
            <Link
              href="/legal/privacy-policy"
              className={`rounded-lg border px-3 py-1.5 font-semibold ${
                slug === "privacy-policy"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              Privacy Policy
            </Link>
            <Link
              href="/legal/terms-and-conditions"
              className={`rounded-lg border px-3 py-1.5 font-semibold ${
                slug === "terms-and-conditions"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/legal/fraud-alert"
              className={`rounded-lg border px-3 py-1.5 font-semibold ${
                slug === "fraud-alert"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              Fraud Alert
            </Link>
          </div>
          <Link href="/" className="font-semibold text-indigo-600 hover:underline">
            &larr; Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
