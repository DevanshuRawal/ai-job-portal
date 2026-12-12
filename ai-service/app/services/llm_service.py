import json
import re
import httpx
from app.core.config import settings
from app.schemas.resume import AtsScoreResponse, ParsedResumeResponse
from app.schemas.copilot import (
    CoverLetterRequest,
    CoverLetterResponse,
    GenerateJdRequest,
    GenerateJdResponse,
    InterviewPrepRequest,
    InterviewPrepResponse,
    InterviewQuestion,
)
from app.services.embedding_service import generate_embedding

KNOWN_SKILLS = [
    "Java", "Spring Boot", "Python", "FastAPI", "Django",
    "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Express",
    "Tailwind CSS", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Prisma",
    "Docker", "Kubernetes", "AWS", "Git", "REST API", "GraphQL",
    "Machine Learning", "NLP", "LLM", "PyTorch", "TensorFlow", "SQL", "CI/CD",
]

RECOMMENDED_KEYWORDS = ["Git", "REST API", "SQL", "Docker", "CI/CD", "Testing"]


def extract_skills(text: str) -> list[str]:
    lower = (text or "").lower()
    found: list[str] = []
    for skill in KNOWN_SKILLS:
        token = skill.lower()
        if len(token) <= 3:
            if re.search(rf"\b{re.escape(token)}\b", lower):
                found.append(skill)
        elif token in lower:
            found.append(skill)
    return found


def parse_resume_text(text: str) -> ParsedResumeResponse:
    cleaned = " ".join((text or "").split())

    if settings.GEMINI_API_KEY:
        try:
            prompt = (
                "Extract JSON with keys skills (string[]), experience_years (number), "
                "education (string[]), summary (string) from this resume:\n" + cleaned[:6000]
            )
            resp = httpx.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={settings.GEMINI_API_KEY}",
                json={"contents": [{"parts": [{"text": prompt}]}]},
                timeout=10.0,
            )
            if resp.status_code == 200:
                raw = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
                match = re.search(r"\{.*\}", raw, re.DOTALL)
                if match:
                    data = json.loads(match.group(0))
                    skills = [str(s) for s in data.get("skills", [])]
                    exp = float(data.get("experience_years", 0) or 0)
                    edu = [str(e) for e in data.get("education", [])]
                    summary = str(data.get("summary", ""))[:300]
                    return ParsedResumeResponse(
                        skills=skills,
                        experience_years=exp,
                        education=edu,
                        summary=summary,
                        embedding=generate_embedding(f"{' '.join(skills)} {cleaned}"),
                    )
        except Exception:
            pass

    skills = extract_skills(cleaned)

    exp_match = re.search(r"(\d+(?:\.\d+)?)\s*\+?\s*(?:years|yrs)", cleaned, re.IGNORECASE)
    experience_years = float(exp_match.group(1)) if exp_match else 0.0

    education = []
    for edu in ["B.Tech", "B.E", "M.Tech", "B.Sc", "M.Sc", "MCA", "BCA", "MBA", "PhD", "Bachelor", "Master"]:
        if edu.lower() in cleaned.lower():
            education.append(edu)

    summary = cleaned[:280] + ("..." if len(cleaned) > 280 else "")
    embedding = generate_embedding(f"{' '.join(skills)} {cleaned}")

    return ParsedResumeResponse(
        skills=skills,
        experience_years=experience_years,
        education=education,
        summary=summary,
        embedding=embedding,
    )


def score_ats(text: str) -> AtsScoreResponse:
    cleaned = " ".join((text or "").split())
    lower = cleaned.lower()
    words = len(cleaned.split())
    skills = extract_skills(cleaned)
    missing_keywords = [kw for kw in RECOMMENDED_KEYWORDS if kw not in skills]

    score = 20
    strengths: list[str] = []
    tips: list[str] = []

    if re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", cleaned):
        score += 10
        strengths.append("Contact email detected.")
    else:
        tips.append("Add a professional email address at the top.")

    if len(skills) >= 6:
        score += 25
        strengths.append(f"Strong technical coverage ({len(skills)} skills detected).")
    elif len(skills) >= 3:
        score += 15
        strengths.append(f"Detected {len(skills)} core skills.")
        tips.append("Add more role-specific frameworks and tools.")
    else:
        score += 5
        tips.append("List your core programming languages, frameworks, and databases clearly.")

    if any(sec in lower for sec in ["experience", "projects", "education"]):
        score += 15
        strengths.append("Structured sections (Experience / Projects / Education) present.")
    else:
        tips.append("Use standard section headings: Experience, Projects, Skills, Education.")

    if re.search(r"\b\d+(?:%|\+|x)\b", cleaned):
        score += 15
        strengths.append("Quantified impact metrics found.")
    else:
        tips.append("Quantify achievements with numbers (e.g., 'Reduced latency by 35%').")

    if 150 <= words <= 900:
        score += 15
        strengths.append(f"Ideal resume length ({words} words).")
    elif words < 150:
        score += 5
        tips.append(f"Resume is brief ({words} words); expand project responsibilities.")
    else:
        score += 10
        tips.append(f"Resume is long ({words} words); trim to 1-2 pages.")

    return AtsScoreResponse(
        ats_score=min(100, score),
        word_count=words,
        detected_skills=skills,
        missing_keywords=missing_keywords[:5],
        strengths=strengths,
        formatting_tips=tips,
    )


def generate_jd(req: GenerateJdRequest) -> GenerateJdResponse:
    skills_str = ", ".join(req.skills) if req.skills else "modern full-stack engineering tools"
    company = req.company or "Our Engineering Team"
    exp_line = f"{req.experience_min:g}+ years of hands-on experience" if req.experience_min > 0 else "Strong foundational knowledge"

    description = (
        f"{company} is hiring a {req.title} ({req.location}) to build reliable, user-centric software.\n\n"
        f"Key Responsibilities:\n"
        f"- Architect and deliver scalable features using {skills_str}.\n"
        f"- Collaborate across product, design, and engineering to ship high-quality releases.\n"
        f"- Write clean, well-tested code and participate in architecture reviews."
    )
    requirements = (
        f"- {exp_line} with {skills_str}.\n"
        f"- Solid understanding of APIs, databases, and version control (Git).\n"
        f"- Clear communication and collaborative problem-solving."
    )
    return GenerateJdResponse(description=description, requirements=requirements)


def generate_cover_letter(req: CoverLetterRequest) -> CoverLetterResponse:
    skills = ", ".join(req.candidate_skills[:6]) if req.candidate_skills else "software engineering"
    letter = (
        f"Dear Hiring Team at {req.company},\n\n"
        f"I am excited to apply for the {req.job_title} position at {req.company}. "
        f"With hands-on experience in {skills}, I have built and shipped production-ready applications "
        f"focused on clean architecture, performance, and reliability.\n\n"
        f"I would welcome the opportunity to bring my technical skills and problem-solving mindset to {req.company}.\n\n"
        f"Sincerely,\n{req.candidate_name}"
    )
    return CoverLetterResponse(cover_letter=letter)


def generate_interview_prep(req: InterviewPrepRequest) -> InterviewPrepResponse:
    skills = ", ".join(req.skills[:5]) if req.skills else "core engineering"
    questions = [
        InterviewQuestion(
            question=f"Walk me through your most impactful project relevant to a {req.job_title} role.",
            focus_area="System Ownership & Impact",
            sample_tip="Use STAR format and include concrete metrics (latency, users, or reliability).",
        ),
        InterviewQuestion(
            question=f"How have you applied {skills} to solve a difficult technical bottleneck?",
            focus_area="Technical Depth",
            sample_tip="Explain trade-offs, alternatives considered, and why your choice worked.",
        ),
        InterviewQuestion(
            question="How do you design APIs and database schemas so they remain maintainable as traffic grows?",
            focus_area="Architecture & Data Modeling",
            sample_tip="Discuss indexing, validation, pagination, and clear error handling.",
        ),
        InterviewQuestion(
            question="Describe a production bug you debugged end-to-end. How did you prevent it from recurring?",
            focus_area="Debugging & Reliability",
            sample_tip="Highlight logs, reproduction steps, root cause, and automated tests.",
        ),
    ]
    return InterviewPrepResponse(questions=questions)
