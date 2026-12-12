"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
}

type StepKey =
  | "mobile"
  | "workStatus"
  | "country"
  | "city"
  | "educationLevel"
  | "course"
  | "institute"
  | "skills"
  | "resume"
  | "preferredCities"
  | "done";

const SUGGESTED_SKILLS = [
  "Java",
  "Python",
  "React",
  "SQL",
  "Data Entry",
  "Excel",
  "MS Office",
  "Sales",
  "Marketing",
  "Communication",
];

const SUGGESTED_CITIES = [
  "Bengaluru",
  "Pune",
  "Delhi NCR",
  "Mumbai",
  "Hyderabad",
  "Chennai",
  "Jaipur",
  "Gurugram",
  "Noida",
  "Remote",
];

export function OnboardingDrawer() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<StepKey>("mobile");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [profileDraft, setProfileDraft] = useState({
    mobile: "",
    workStatus: "Fresher",
    country: "In India",
    city: "",
    educationLevel: "",
    course: "",
    institute: "",
    skills: [] as string[],
    resumeName: "",
    atsScore: 0,
    preferredCities: [] as string[],
  });

  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initConversation = () => {
    const metaRaw = localStorage.getItem("ai_job_portal_register_meta");
    let prefilledMobile = "";
    let prefilledStatus = "";
    if (metaRaw) {
      try {
        const meta = JSON.parse(metaRaw);
        prefilledMobile = meta.mobile || "";
        prefilledStatus = meta.workStatus === "EXPERIENCED" ? "Experienced" : meta.workStatus === "FRESHER" ? "Fresher" : "";
      } catch {}
    }

    const initialMsgs: ChatMessage[] = [
      {
        id: "m1",
        sender: "bot",
        text: "Welcome to TalentPulse AI! Let's set up your profile in 60 seconds so recruiters can discover you.",
      },
    ];

    if (prefilledMobile) {
      initialMsgs.push(
        { id: "m2", sender: "bot", text: "What's your mobile number? 📱" },
        { id: "m3", sender: "user", text: prefilledMobile },
        {
          id: "m4",
          sender: "bot",
          text: "Are you a fresher or experienced jobseeker? We'll personalise your job recommendations based on this.",
        }
      );
      setProfileDraft((p) => ({
        ...p,
        mobile: prefilledMobile,
        workStatus: prefilledStatus || "Fresher",
      }));
      setStep("workStatus");
    } else {
      initialMsgs.push({
        id: "m2",
        sender: "bot",
        text: "Recruiters need a number where they can reach you. What's your mobile number? 📱",
      });
      setStep("mobile");
    }

    setMessages(initialMsgs);
    setSelectedSkills([]);
    setSelectedCities([]);
    setInputValue("");
  };

  useEffect(() => {
    const checkPending = () => {
      const pending = localStorage.getItem("ai_job_portal_onboarding_pending");
      if (pending === "true" && pathname !== "/login" && pathname !== "/register") {
        initConversation();
        setOpen(true);
      }
    };
    checkPending();

    const onManualOpen = () => {
      initConversation();
      setOpen(true);
    };
    window.addEventListener("open-onboarding-drawer", onManualOpen);
    return () => window.removeEventListener("open-onboarding-drawer", onManualOpen);
  }, [pathname]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, step, open]);

  const appendMessages = (...newMsgs: Array<{ sender: "bot" | "user"; text: string }>) => {
    setMessages((prev) => [
      ...prev,
      ...newMsgs.map((m, i) => ({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        sender: m.sender,
        text: m.text,
      })),
    ]);
  };

  const persistProfile = (finalDraft: typeof profileDraft) => {
    const existingRaw = localStorage.getItem("ai_job_portal_candidate_profile");
    let existing: Record<string, unknown> = {};
    if (existingRaw) {
      try {
        existing = JSON.parse(existingRaw);
      } catch {}
    }

    const updated = {
      ...existing,
      phone: finalDraft.mobile || existing.phone,
      workStatus: finalDraft.workStatus,
      currentCity: finalDraft.city || existing.currentCity,
      educationLevel: finalDraft.educationLevel,
      course: finalDraft.course,
      institute: finalDraft.institute,
      skills: finalDraft.skills.length > 0 ? finalDraft.skills : existing.skills || [],
      preferredLocations: finalDraft.preferredCities,
      resumeFileName: finalDraft.resumeName || existing.resumeFileName,
      atsScore: finalDraft.atsScore || existing.atsScore,
    };

    localStorage.setItem("ai_job_portal_candidate_profile", JSON.stringify(updated));
    localStorage.setItem("ai_job_portal_onboarding_pending", "done");
  };

  const handleClose = () => {
    localStorage.setItem("ai_job_portal_onboarding_pending", "done");
    setOpen(false);
  };

  const advanceAfterMobile = (val: string) => {
    const cleaned = val.trim();
    if (!cleaned) return;
    setProfileDraft((p) => ({ ...p, mobile: cleaned }));
    appendMessages(
      { sender: "user", text: cleaned },
      {
        sender: "bot",
        text: "Are you a fresher or experienced jobseeker? We will personalise your experience based on this.",
      }
    );
    setInputValue("");
    setStep("workStatus");
  };

  const handleSelectWorkStatus = (status: "Fresher" | "Experienced") => {
    setProfileDraft((p) => ({ ...p, workStatus: status }));
    appendMessages(
      { sender: "user", text: status },
      { sender: "bot", text: "Do you live in India or outside India?" }
    );
    setStep("country");
  };

  const handleSelectCountry = (country: "In India" | "Outside India") => {
    setProfileDraft((p) => ({ ...p, country }));
    appendMessages(
      { sender: "user", text: country },
      {
        sender: "bot",
        text: "Which city do you live in? This helps us match you to relevant jobs.",
      }
    );
    setStep("city");
  };

  const handleSelectCity = (city: string) => {
    const trimmed = city.trim();
    if (!trimmed) return;
    setProfileDraft((p) => ({ ...p, city: trimmed }));
    appendMessages(
      { sender: "user", text: trimmed },
      {
        sender: "bot",
        text: "Let's complete your education details. What is your highest education level?",
      }
    );
    setInputValue("");
    setStep("educationLevel");
  };

  const handleSelectEducationLevel = (level: string) => {
    setProfileDraft((p) => ({ ...p, educationLevel: level }));
    appendMessages(
      { sender: "user", text: level },
      { sender: "bot", text: "Which course or degree did you study?" }
    );
    setStep("course");
  };

  const handleSelectCourse = (course: string) => {
    const trimmed = course.trim();
    if (!trimmed) return;
    setProfileDraft((p) => ({ ...p, course: trimmed }));
    appendMessages(
      { sender: "user", text: trimmed },
      {
        sender: "bot",
        text: `Nice! In which institute/university did you study ${trimmed}, and what is your passing year?`,
      }
    );
    setInputValue("");
    setStep("institute");
  };

  const handleInstituteSubmit = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    setProfileDraft((p) => ({ ...p, institute: trimmed }));
    appendMessages(
      { sender: "user", text: trimmed },
      {
        sender: "bot",
        text: "Got it 👍! Key skills help us suggest matching jobs. Select at least 1 skill below or type your own:",
      }
    );
    setInputValue("");
    setStep("skills");
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleAddCustomSkill = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    if (!selectedSkills.includes(trimmed)) {
      setSelectedSkills((prev) => [...prev, trimmed]);
    }
    setInputValue("");
  };

  const handleSkillsDone = () => {
    const finalSkills = selectedSkills.length > 0 ? selectedSkills : ["Communication", "SQL"];
    setProfileDraft((p) => ({ ...p, skills: finalSkills }));
    appendMessages(
      { sender: "user", text: finalSkills.join(", ") },
      {
        sender: "bot",
        text: "70% of recruiters discover candidates through their resume. Would you like to upload your PDF resume now?",
      }
    );
    setStep("resume");
  };

  const handleResumeFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      const res = await fetch("/api/parse-resume", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      const score = data?.atsScore || 78;
      const nextDraft = {
        ...profileDraft,
        resumeName: file.name,
        atsScore: score,
      };
      setProfileDraft(nextDraft);
      appendMessages(
        { sender: "user", text: `${file.name} ✓ (ATS: ${score}/100)` },
        {
          sender: "bot",
          text: "Which cities are you willing to work in? Select up to 10 locations.",
        }
      );
      setStep("preferredCities");
    } catch {
      appendMessages(
        { sender: "user", text: `${file.name} ✓` },
        {
          sender: "bot",
          text: "Which cities are you willing to work in? Select up to 10 locations.",
        }
      );
      setStep("preferredCities");
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSkipResume = () => {
    appendMessages(
      { sender: "user", text: "I'll upload later" },
      {
        sender: "bot",
        text: "No problem! Which cities are you willing to work in? Select up to 10 locations.",
      }
    );
    setStep("preferredCities");
  };

  const togglePreferredCity = (city: string) => {
    setSelectedCities((prev) => {
      if (prev.includes(city)) return prev.filter((c) => c !== city);
      if (prev.length >= 10) return prev;
      return [...prev, city];
    });
  };

  const handlePreferredCitiesDone = () => {
    const finalCities = selectedCities.length > 0 ? selectedCities : [profileDraft.city || "Bengaluru", "Remote"];
    const finalDraft = { ...profileDraft, preferredCities: finalCities };
    setProfileDraft(finalDraft);
    persistProfile(finalDraft);
    appendMessages(
      { sender: "user", text: finalCities.join(", ") },
      {
        sender: "bot",
        text: "Your profile details have been updated! 🎉 You're all set to get AI-matched job recommendations.",
      }
    );
    setStep("done");
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === "mobile") advanceAfterMobile(inputValue);
    else if (step === "city") handleSelectCity(inputValue);
    else if (step === "course") handleSelectCourse(inputValue);
    else if (step === "institute") handleInstituteSubmit(inputValue);
    else if (step === "skills") handleAddCustomSkill();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              TP
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">Profile Setup Assistant</p>
              <p className="text-[11px] text-slate-500">Quick interactive onboarding</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close onboarding assistant"
            className="rounded-lg px-2.5 py-1 text-lg font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            ✕
          </button>
        </div>

        {/* Chat Body */}
        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                  msg.sender === "user"
                    ? "bg-indigo-600 font-medium text-white"
                    : "border border-slate-200 bg-white text-slate-800"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {/* Interactive Step Controls */}
          {step === "workStatus" && (
            <div className="flex flex-wrap gap-2 pt-1">
              {(["Fresher", "Experienced"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectWorkStatus(opt)}
                  className="rounded-full border border-indigo-200 bg-white px-4 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {step === "country" && (
            <div className="flex flex-wrap gap-2 pt-1">
              {(["In India", "Outside India"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectCountry(opt)}
                  className="rounded-full border border-indigo-200 bg-white px-4 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {step === "city" && (
            <div className="flex flex-wrap gap-2 pt-1">
              {["Bengaluru", "Delhi NCR", "Mumbai", "Pune", "Hyderabad", "Jaipur", "Chennai"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleSelectCity(c)}
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {step === "educationLevel" && (
            <div className="flex flex-wrap gap-2 pt-1">
              {["Graduate or Diploma", "Post Graduate", "12th / High School", "Doctorate / PhD"].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleSelectEducationLevel(lvl)}
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                >
                  {lvl}
                </button>
              ))}
            </div>
          )}

          {step === "course" && (
            <div className="flex flex-wrap gap-2 pt-1">
              {["B.Tech / B.E.", "BCA / MCA", "B.Sc / M.Sc", "BBA / MBA", "B.Com"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleSelectCourse(c)}
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {step === "skills" && (
            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3">
              {selectedSkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedSkills.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSkill(s)}
                      className="rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-semibold text-white"
                    >
                      {s} ✕
                    </button>
                  ))}
                </div>
              )}
              <p className="text-[11px] font-semibold text-slate-500">Suggestions:</p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_SKILLS.filter((s) => !selectedSkills.includes(s)).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSkill(s)}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-700 hover:border-indigo-300"
                  >
                    {s} +
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "resume" && (
            <div className="flex flex-wrap gap-2 pt-1">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleResumeFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingResume}
                onClick={() => fileInputRef.current?.click()}
                className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {uploadingResume ? "Analyzing PDF..." : "Upload Resume (PDF)"}
              </button>
              <button
                type="button"
                onClick={handleSkipResume}
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Skip for now
              </button>
            </div>
          )}

          {step === "preferredCities" && (
            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3">
              {selectedCities.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedCities.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => togglePreferredCity(c)}
                      className="rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-semibold text-white"
                    >
                      {c} ✕
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_CITIES.filter((c) => !selectedCities.includes(c)).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => togglePreferredCity(c)}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-700 hover:border-indigo-300"
                  >
                    {c} +
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "done" && (
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  router.push("/jobs");
                }}
                className="rounded-full bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Explore Matching Jobs &rarr;
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  router.push("/profile");
                }}
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                View My Profile
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Footer Input / Done Bar */}
        <div className="border-t border-slate-200 bg-white p-3.5">
          {(step === "mobile" || step === "city" || step === "course" || step === "institute" || step === "skills") && (
            <form onSubmit={handleTextSubmit} className="flex gap-2">
              <input
                type={step === "mobile" ? "tel" : "text"}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={
                  step === "mobile"
                    ? "Enter 10-digit mobile number..."
                    : step === "institute"
                    ? "e.g. Poornima University, 2026"
                    : step === "skills"
                    ? "Type a skill and press Enter..."
                    : "Type your answer..."
                }
                className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-xs outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                {step === "skills" ? "Add" : "Send"}
              </button>
            </form>
          )}

          {step === "skills" && (
            <button
              type="button"
              onClick={handleSkillsDone}
              className="mt-2.5 w-full rounded-full bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              Done ({selectedSkills.length} selected)
            </button>
          )}

          {step === "preferredCities" && (
            <button
              type="button"
              onClick={handlePreferredCitiesDone}
              className="w-full rounded-full bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Done &amp; Save Profile
            </button>
          )}

          {step !== "mobile" &&
            step !== "city" &&
            step !== "course" &&
            step !== "institute" &&
            step !== "skills" &&
            step !== "preferredCities" && (
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Tap an option above to continue</span>
                <button type="button" onClick={handleClose} className="font-semibold text-indigo-600 hover:underline">
                  Maybe Later
                </button>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
