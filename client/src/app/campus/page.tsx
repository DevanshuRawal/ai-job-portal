"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { jobService } from "@/services/jobService";
import { Job } from "@/types/job";
import { EXAM_LANGUAGES } from "@/lib/campusExam";

interface QuizQuestion {
  question: string;
  options: string[];
  correctOption: string;
  explanation: string;
}

interface CampusEvent {
  title: string;
  type: string;
  schedule: string;
  tag: string;
  duration: string;
  eligibility: string;
  overview: string;
  agenda: string[];
  perks: string[];
}

const CAMPUS_EVENTS: CampusEvent[] = [
  {
    title: "All-India Freshers Coding & SQL Challenge",
    type: "Contest",
    schedule: "Every Saturday · 8:00 PM IST",
    tag: "Direct Interview Shortlist",
    duration: "90 Minutes (Online Proctored)",
    eligibility: "2024, 2025 & 2026 Graduates (B.Tech, BCA, MCA, B.Sc CS/IT)",
    overview:
      "A national-level coding and database challenge designed to fast-track top performers directly into technical interview rounds with hiring partners.",
    agenda: [
      "2 DSA Coding Problems (Arrays, Trees, Dynamic Programming)",
      "3 Real-World SQL Query & Optimization Challenges",
      "10 Rapid-Fire CS Fundamentals MCQs (OS, DBMS, Networks)",
    ],
    perks: [
      "Top 10% scorers receive Direct Interview Shortlist badges",
      "Verified Performance Certificate for your TalentPulse Profile",
      "Detailed AI score breakdown & topic-wise improvement tips",
    ],
  },
  {
    title: "Cracking Off-Campus Tech & AI Roles in 2026",
    type: "Webinar",
    schedule: "Wednesday · 6:30 PM IST",
    tag: "Live Q&A + Resume Review",
    duration: "60 Minutes (Live Interactive Session)",
    eligibility: "All College Students, Final-Year Grads & Job Seekers",
    overview:
      "Learn practical off-campus job search strategies, ATS-friendly resume structuring, and how to stand out in AI-screened hiring pipelines.",
    agenda: [
      "How Recruiter AI Match Scoring & ATS Parsers Evaluate Resumes",
      "Cold Outreach Templates & Referral Playbook for Product Startups",
      "Live Resume Teardown & Interactive Q&A with Hiring Leads",
    ],
    perks: [
      "Downloadable ATS Resume Checklist & Project Bullet Templates",
      "Live Q&A access with engineering & talent leads",
      "Recording + curated off-campus hiring tracker link",
    ],
  },
  {
    title: "Campus Drive: Graduate Engineer & Analyst Roles",
    type: "Hiring Drive",
    schedule: "Open for 2025 & 2026 Batch",
    tag: "Pan-India Locations",
    duration: "3-Stage Virtual Hiring Process",
    eligibility: "2025 & 2026 Batch · Minimum 60% / 6.5 CGPA · No Active Backlogs",
    overview:
      "Unified campus hiring drive for Full Stack Trainee, QA Automation, Data Analyst, and Business Operations roles across partner companies.",
    agenda: [
      "Stage 1: Online Aptitude & Role Assessment (45 Mins)",
      "Stage 2: Technical / Case Study Interview (45 Mins)",
      "Stage 3: HR & Culture Fit Discussion + Offer Rollout",
    ],
    perks: [
      "CTC range: ₹5.0 LPA – ₹10.5 LPA based on role & performance",
      "Locations: Bengaluru, Pune, Hyderabad, Delhi NCR & Remote",
      "Fast-track offer letters within 7 business days",
    ],
  },
];

export default function CampusHubPage() {
  const [topic, setTopic] = useState("DSA & Coding Placement Test");
  const [examLanguage, setExamLanguage] = useState<string>("Java");
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fresherJobs, setFresherJobs] = useState<Job[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CampusEvent | null>(null);
  const [registeredEvents, setRegisteredEvents] = useState<string[]>([]);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regCollege, setRegCollege] = useState("");
  const [regNotice, setRegNotice] = useState("");

  useEffect(() => {
    const savedRegs = localStorage.getItem("talentpulse_campus_registrations");
    if (savedRegs) {
      try {
        setRegisteredEvents(JSON.parse(savedRegs) as string[]);
      } catch {
        localStorage.removeItem("talentpulse_campus_registrations");
      }
    }
    jobService
      .listJobs({ maxExperience: "1" })
      .then((list) => setFresherJobs(list.slice(0, 6)))
      .catch(() => {});
  }, []);

  const handleEventRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !regName.trim() || !regEmail.trim()) return;
    const updated = Array.from(new Set([...registeredEvents, selectedEvent.title]));
    setRegisteredEvents(updated);
    localStorage.setItem("talentpulse_campus_registrations", JSON.stringify(updated));
    setRegNotice(`Registered for "${selectedEvent.title}"! Confirmation sent to ${regEmail.trim()}.`);
    setRegName("");
    setRegEmail("");
    setRegCollege("");
  };

  const generateQuiz = async () => {
    setLoading(true);
    setSubmitted(false);
    setSelectedAnswers({});
    try {
      const res = await fetch("/api/campus-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        data?: { questions?: QuizQuestion[] };
      };
      if (json.success) {
        setQuiz(json.data?.questions || []);
      }
    } finally {
      setLoading(false);
    }
  };

  const score = quiz.reduce(
    (acc, q, idx) => (selectedAnswers[idx] === q.correctOption ? acc + 1 : acc),
    0
  );

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-7 text-white shadow-sm">
        <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          College Students &amp; Fresh Grads
        </span>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
          Campus Placement Arena, Aptitude Tests &amp; Fresher Jobs
        </h1>
        <p className="mt-1 text-xs text-indigo-100 sm:text-sm">
          Practice AI placement quizzes, join weekly coding contests, and apply to entry-level Tech &amp; Non-Tech roles.
        </p>
      </div>

      {/* Contests & Webinars */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">
          Contests, Webinars &amp; Hiring Drives
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {CAMPUS_EVENTS.map((ev) => (
            <div
              key={ev.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                  {ev.type}
                </span>
                <h3 className="mt-2.5 text-sm font-bold text-slate-900">{ev.title}</h3>
                <p className="mt-1 text-xs text-slate-500">{ev.schedule}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs font-semibold text-emerald-700">{ev.tag}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedEvent(ev);
                    setRegNotice("");
                  }}
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  {registeredEvents.includes(ev.title) ? "Registered ✓ (View Guide)" : "View Guide & Register →"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Event Documentation & Registration Modal */}
        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                    {selectedEvent.type} · {selectedEvent.duration}
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold text-slate-900">
                    {selectedEvent.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {selectedEvent.schedule} · {selectedEvent.tag}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600"
                >
                  ✕
                </button>
              </div>

              <div className="mt-4 space-y-4 border-t border-slate-100 pt-4 text-xs">
                <div>
                  <h4 className="font-bold uppercase tracking-wider text-slate-400">Overview</h4>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {selectedEvent.overview}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <span className="font-bold text-slate-900">Eligibility: </span>
                  <span className="text-slate-700">{selectedEvent.eligibility}</span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className="font-bold text-slate-900">Agenda &amp; Format</h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-600">
                      {selectedEvent.agenda.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">What You Get (Perks)</h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-600">
                      {selectedEvent.perks.map((perk) => (
                        <li key={perk}>{perk}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                {regNotice ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                    {regNotice}
                  </div>
                ) : registeredEvents.includes(selectedEvent.title) ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                    You are already registered for this {selectedEvent.type.toLowerCase()} ✓
                  </div>
                ) : (
                  <form onSubmit={handleEventRegister} className="space-y-3 text-xs">
                    <h4 className="text-sm font-bold text-slate-900">
                      Quick Registration (No Login Required)
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Full Name *"
                        className="rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                      />
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="Email Address *"
                        className="rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                      />
                      <input
                        type="text"
                        value={regCollege}
                        onChange={(e) => setRegCollege(e.target.value)}
                        placeholder="College / Batch (Optional)"
                        className="rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      Confirm Registration
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* AI Placement Coding Exam Launcher (Dedicated 45-Min Proctored Page) */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            AI Placement Coding Exam (5 Questions · 45 Min)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Format: 1 Easy + 2 Medium + 2 Hard · Proctored (No Tab Switch / No Copy-Paste) · AI Answer Detection &amp; Instant Result
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            value={examLanguage}
            onChange={(e) => setExamLanguage(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            {EXAM_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                Language: {lang}
              </option>
            ))}
          </select>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option>DSA &amp; Coding Placement Test</option>
            <option>Full Stack Web Development</option>
            <option>SQL &amp; Database Optimization</option>
            <option>OS, DBMS &amp; System Design</option>
          </select>
          <Link
            href={`/campus/exam?language=${encodeURIComponent(examLanguage)}&topic=${encodeURIComponent(topic)}`}
            className="flex items-center justify-center rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
          >
            Start 5-Question Exam &rarr;
          </Link>
        </div>

        {quiz.length > 0 && (
          <div className="space-y-5 border-t border-slate-100 pt-4">
            {quiz.map((item, idx) => (
              <div key={idx} className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  {idx + 1}. {item.question}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {item.options.map((opt) => {
                    const isPicked = selectedAnswers[idx] === opt;
                    const isRight = submitted && opt === item.correctOption;
                    const isWrong = submitted && isPicked && opt !== item.correctOption;

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => setSelectedAnswers({ ...selectedAnswers, [idx]: opt })}
                        className={`rounded-xl border p-2.5 text-left text-xs transition ${
                          isRight
                            ? "border-emerald-400 bg-emerald-50 font-bold text-emerald-900"
                            : isWrong
                            ? "border-rose-300 bg-rose-50 text-rose-800"
                            : isPicked
                            ? "border-indigo-500 bg-indigo-50 font-semibold text-indigo-900"
                            : "border-slate-200 bg-slate-50 hover:border-indigo-300"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                    <strong>Explanation:</strong> {item.explanation}
                  </p>
                )}
              </div>
            ))}

            {!submitted ? (
              <button
                type="button"
                onClick={() => setSubmitted(true)}
                className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Submit Test &amp; Check Score
              </button>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
                Your Score: {score} / {quiz.length}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Fresher & Entry-Level Openings */}
      {fresherJobs.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-slate-900">
            Fresher &amp; Entry-Level Openings ({fresherJobs.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {fresherJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{job.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {job.company?.name} · {job.location}
                  </p>
                </div>
                <Link
                  href={`/jobs/${job.id}`}
                  className="shrink-0 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  View &amp; Apply
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
