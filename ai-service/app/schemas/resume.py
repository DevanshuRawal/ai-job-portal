from pydantic import BaseModel, Field


class ResumeTextRequest(BaseModel):
    text: str = Field(..., min_length=20)


class ParsedResumeResponse(BaseModel):
    skills: list[str]
    experience_years: float
    education: list[str]
    summary: str
    embedding: list[float]


class AtsScoreResponse(BaseModel):
    ats_score: int = Field(..., ge=0, le=100)
    word_count: int
    detected_skills: list[str]
    missing_keywords: list[str]
    strengths: list[str]
    formatting_tips: list[str]
