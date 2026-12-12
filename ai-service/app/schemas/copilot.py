from pydantic import BaseModel, Field


class GenerateJdRequest(BaseModel):
    title: str
    company: str = ""
    location: str = "Hybrid / Remote"
    skills: list[str] = Field(default_factory=list)
    experience_min: float = 0.0


class GenerateJdResponse(BaseModel):
    description: str
    requirements: str


class CoverLetterRequest(BaseModel):
    candidate_name: str
    candidate_skills: list[str] = Field(default_factory=list)
    job_title: str
    company: str
    job_description: str = ""


class CoverLetterResponse(BaseModel):
    cover_letter: str


class InterviewPrepRequest(BaseModel):
    job_title: str
    skills: list[str] = Field(default_factory=list)


class InterviewQuestion(BaseModel):
    question: str
    focus_area: str
    sample_tip: str


class InterviewPrepResponse(BaseModel):
    questions: list[InterviewQuestion]
