"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  EXAM_DURATION_SECONDS,
  EXAM_LANGUAGES,
  ExamEvalReport,
  ExamQuestion,
  evaluateFallbackCodingExam,
  getStarterCodeForQuestion,
} from "@/lib/campusExam";
import { CodeIdeEditor } from "@/components/campus/CodeIdeEditor";

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function difficultyBadge(diff: string) {
  if (diff === "Easy") return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
  if (diff === "Medium") return "bg-amber-500/15 text-amber-400 border-amber-500/30";
  return "bg-rose-500/15 text-rose-400 border-rose-500/30";
}

function ProctoredExamContent() {
  const searchParams = useSearchParams();
  const initialLanguage = searchParams.get("language") || "Java";
  const topic = searchParams.get("topic") || "DSA & Coding";

  const [language, setLanguage] = useState(initialLanguage);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [leftTab, setLeftTab] = useState<"description" | "rules">("description");
  const [bottomTab, setBottomTab] = useState<"testcase" | "result">("testcase");
  const [runOutput, setRunOutput] = useState<{
    passed: boolean;
    score: number;
    feedback: string;
    aiSuspected: boolean;
  } | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [terminatedReason, setTerminatedReason] = useState<string | null>(null);
  const [clipboardWarning, setClipboardWarning] = useState("");
  const [report, setReport] = useState<ExamEvalReport | null>(null);

  const submittedRef = useRef(false);
  const questionsRef = useRef<ExamQuestion[]>([]);
  const answersRef = useRef<Record<number, string>>({});

  questionsRef.current = questions;
  answersRef.current = answers;

  const submitExam = useCallback(
    async (terminationNote?: string) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      if (terminationNote) {
        setTerminatedReason(terminationNote);
      }
      setSubmitting(true);
      try {
        const res = await fetch("/api/campus-exam", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "evaluate",
            language,
            topic,
            questions: questionsRef.current,
            answers: answersRef.current,
          }),
        });
        const json = (await res.json()) as {
          success?: boolean;
          report?: ExamEvalReport;
        };
        if (json.success && json.report) {
          setReport(json.report);
        }
      } finally {
        setSubmitting(false);
      }
    },
    [language, topic]
  );

  // Load 5 questions (1 Easy, 2 Medium, 2 Hard)
  useEffect(() => {
    setLoading(true);
    fetch("/api/campus-exam", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "generate", language: initialLanguage, topic }),
    })
      .then((res) => res.json())
      .then((json: { success?: boolean; questions?: ExamQuestion[] }) => {
        if (json.success && Array.isArray(json.questions)) {
          setQuestions(json.questions);
          const initial: Record<number, string> = {};
          json.questions.forEach((q, idx) => {
            initial[idx] = q.starterCode || getStarterCodeForQuestion(initialLanguage, idx);
          });
          setAnswers(initial);
        }
      })
      .finally(() => setLoading(false));
  }, [initialLanguage, topic]);

  // 45-minute countdown timer
  useEffect(() => {
    if (loading || report || terminatedReason) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          submitExam("Time Up (45:00 elapsed) — Exam auto-submitted.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, report, terminatedReason, submitExam]);

  // Anti-cheat: terminate and exit exam if user switches browser tab or leaves window
  useEffect(() => {
    if (loading || report || terminatedReason) return;

    const handleVisibility = () => {
      if (document.hidden && !submittedRef.current) {
        submitExam("Exam Terminated: You switched browser tabs during the proctored test.");
      }
    };

    const handleBlur = () => {
      if (!submittedRef.current) {
        submitExam("Exam Terminated: Window focus lost (screen/tab switch detected).");
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [loading, report, terminatedReason, submitExam]);

  const blockClipboard = (e: React.ClipboardEvent | React.MouseEvent) => {
    e.preventDefault();
    setClipboardWarning("Copy, Paste, Cut, and Right-Click are disabled during this exam.");
  };

  const handleLanguageChange = (nextLang: string) => {
    setLanguage(nextLang);
    setAnswers((prev) => ({
      ...prev,
      [activeIdx]: getStarterCodeForQuestion(nextLang, activeIdx),
    }));
    setRunOutput(null);
  };

  const handleRunCurrent = () => {
    const q = questions[activeIdx];
    if (!q) return;
    const evalRes = evaluateFallbackCodingExam([q], { 0: answers[activeIdx] || "" });
    const item = evalRes.questionResults[0];
    setRunOutput({
      passed: item.passed,
      score: item.score,
      feedback: item.feedback,
      aiSuspected: item.aiSuspected,
    });
    setBottomTab("result");
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-800 bg-[#181818] p-8 text-center text-zinc-200">
        <p className="text-sm font-semibold">
          Loading {initialLanguage} Coding IDE (1 Easy · 2 Medium · 2 Hard)...
        </p>
      </div>
    );
  }

  if (report || terminatedReason) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        {terminatedReason && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-950/50 p-5 text-sm font-bold text-rose-200">
            ⚠️ {terminatedReason}
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                {language} · {topic}
              </span>
              <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
                Exam Evaluation Result
              </h1>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-center">
              <div className="text-xs font-semibold text-emerald-700">Final Score</div>
              <div className="text-2xl font-extrabold text-emerald-900">
                {report ? `${report.overallScore} / 100` : "Calculating..."}
              </div>
            </div>
          </div>

          {report && (
            <>
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700">
                AI Detection Status: {report.aiRiskSummary}
              </div>

              <div className="mt-5 space-y-3">
                {report.questionResults.map((r, i) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-500">Q{i + 1}</span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          {r.difficulty}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">{r.title}</h3>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-bold">
                        {r.aiSuspected && (
                          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-rose-700">
                            AI Flagged
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 ${
                            r.passed
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {r.score} / 20
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{r.feedback}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/campus"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              Back to Campus Arena
            </Link>
            <Link
              href="/jobs"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Browse Fresher Jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const current = questions[activeIdx];

  return (
    <div
      onCopy={blockClipboard}
      onPaste={blockClipboard}
      onCut={blockClipboard}
      onContextMenu={blockClipboard}
      className="select-none space-y-3"
    >
      {/* Top LeetCode-style IDE Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-[#141414] px-4 py-2.5 text-zinc-100">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-zinc-400">Problem List:</span>
          {questions.map((q, idx) => (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                setActiveIdx(idx);
                setRunOutput(null);
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                activeIdx === idx
                  ? "border-red-500 bg-red-600 text-white"
                  : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500"
              }`}
            >
              {idx + 1}. {q.difficulty}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRunCurrent}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 py-1.5 text-xs font-bold text-zinc-100 hover:bg-zinc-700"
          >
            ▶ Run
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitExam()}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            {submitting ? "Evaluating..." : "Submit"}
          </button>
          <span className="rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-1.5 text-xs font-extrabold text-rose-300">
            ⏱ {formatClock(secondsLeft)}
          </span>
        </div>
      </div>

      {clipboardWarning && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-2 text-xs font-bold text-rose-200">
          ⚠️ {clipboardWarning}
        </div>
      )}

      {/* Split-Pane IDE Workspace */}
      {current && (
        <div className="grid gap-3 lg:grid-cols-12">
          {/* Left Pane: Problem Description */}
          <div className="flex flex-col rounded-xl border border-zinc-800 bg-[#1e1e1e] text-zinc-100 lg:col-span-5">
            <div className="flex items-center gap-4 border-b border-zinc-800 bg-[#181818] px-4 py-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLeftTab("description")}
                className={`border-b-2 pb-1 transition ${
                  leftTab === "description"
                    ? "border-red-500 text-white"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                📄 Description
              </button>
              <button
                type="button"
                onClick={() => setLeftTab("rules")}
                className={`border-b-2 pb-1 transition ${
                  leftTab === "rules"
                    ? "border-red-500 text-white"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                🛡️ Proctoring Rules
              </button>
            </div>

            {leftTab === "description" ? (
              <div className="space-y-4 p-5">
                <div>
                  <h1 className="text-lg font-extrabold text-white">
                    {activeIdx + 1}. {current.title}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${difficultyBadge(
                        current.difficulty
                      )}`}
                    >
                      {current.difficulty}
                    </span>
                    <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] text-zinc-300">
                      {topic}
                    </span>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-zinc-200">{current.prompt}</p>

                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-zinc-300">Example 1:</p>
                  <div className="space-y-1.5 rounded-lg border border-zinc-800 bg-[#141414] p-3 font-mono text-xs">
                    <div>
                      <span className="font-bold text-zinc-400">Input: </span>
                      <span className="text-emerald-400">{current.sampleInput}</span>
                    </div>
                    <div>
                      <span className="font-bold text-zinc-400">Output: </span>
                      <span className="text-amber-300">{current.sampleOutput}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 text-xs text-zinc-400">
                  <p className="font-bold text-zinc-300">Constraints:</p>
                  <ul className="list-disc space-y-1 pl-4">
                    <li>Time Limit: 45 minutes total across all 5 questions (1E · 2M · 2H).</li>
                    <li>Expected optimal time &amp; space complexity in {language}.</li>
                    <li>Copy/Paste &amp; tab switching are strictly monitored.</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="space-y-3 p-5 text-xs text-zinc-300">
                <p className="font-bold text-amber-400">Proctored Exam Guidelines</p>
                <ul className="list-disc space-y-2 pl-4 leading-relaxed">
                  <li>Switching browser tabs or minimizing the window immediately ends the exam.</li>
                  <li>Copy, Paste, Cut, and Right-Click are blocked inside the exam workspace.</li>
                  <li>AI originality detection checks every submitted answer for boilerplate text.</li>
                </ul>
              </div>
            )}
          </div>

          {/* Right Pane: Code Editor (Top) + Testcase/Result (Bottom) */}
          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#1e1e1e]">
              {/* Code Editor Header with Language Switcher */}
              <div className="flex items-center justify-between border-b border-zinc-800 bg-[#181818] px-4 py-2 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-emerald-400">&lt;/&gt; Code</span>
                  <select
                    aria-label="Select Coding Language"
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-zinc-100 outline-none focus:border-red-500"
                  >
                    {EXAM_LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [activeIdx]: getStarterCodeForQuestion(language, activeIdx),
                    }))
                  }
                  className="rounded-md border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:bg-zinc-800"
                >
                  ↺ Reset Code
                </button>
              </div>

              <CodeIdeEditor
                value={answers[activeIdx] || ""}
                onChange={(nextVal) =>
                  setAnswers((prev) => ({ ...prev, [activeIdx]: nextVal }))
                }
                onBlockClipboard={blockClipboard}
              />
            </div>

            {/* Bottom Right: Testcase & Test Result Panel */}
            <div className="rounded-xl border border-zinc-800 bg-[#1e1e1e] text-zinc-100">
              <div className="flex items-center justify-between border-b border-zinc-800 bg-[#181818] px-4 py-2 text-xs font-semibold">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setBottomTab("testcase")}
                    className={`border-b-2 pb-1 transition ${
                      bottomTab === "testcase"
                        ? "border-emerald-500 text-white"
                        : "border-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    ✓ Testcase
                  </button>
                  <button
                    type="button"
                    onClick={() => setBottomTab("result")}
                    className={`border-b-2 pb-1 transition ${
                      bottomTab === "result"
                        ? "border-emerald-500 text-white"
                        : "border-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    &gt;_ Test Result
                  </button>
                </div>
                <span className="text-[11px] text-zinc-500">Ln {((answers[activeIdx] || "").split("\n").length)}</span>
              </div>

              <div className="p-4 text-xs">
                {bottomTab === "testcase" ? (
                  <div className="space-y-2 font-mono">
                    <div className="rounded-lg bg-[#141414] p-2.5">
                      <span className="text-zinc-400">Input = </span>
                      <span className="text-emerald-400">{current.sampleInput}</span>
                    </div>
                    <div className="rounded-lg bg-[#141414] p-2.5">
                      <span className="text-zinc-400">Expected = </span>
                      <span className="text-amber-300">{current.sampleOutput}</span>
                    </div>
                  </div>
                ) : runOutput ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-extrabold ${
                          runOutput.passed ? "text-emerald-400" : "text-amber-400"
                        }`}
                      >
                        {runOutput.passed ? "Accepted (Sample Check)" : "Needs Improvement"}
                      </span>
                      <span className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                        {runOutput.score}/20
                      </span>
                      {runOutput.aiSuspected && (
                        <span className="rounded bg-rose-950 px-2 py-0.5 text-[11px] text-rose-300">
                          AI Flagged
                        </span>
                      )}
                    </div>
                    <p className="text-zinc-300">{runOutput.feedback}</p>
                  </div>
                ) : (
                  <p className="py-2 text-center text-zinc-500">
                    You must click &quot;▶ Run&quot; to test your {language} code first
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CampusExamPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-800 bg-[#181818] p-8 text-center text-sm text-zinc-300">
          Loading Proctored Coding IDE...
        </div>
      }
    >
      <ProctoredExamContent />
    </Suspense>
  );
}
