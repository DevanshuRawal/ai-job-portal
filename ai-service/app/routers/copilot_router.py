from fastapi import APIRouter, Depends
from app.core.security import verify_internal_api_key
from app.schemas.copilot import (
    CoverLetterRequest,
    CoverLetterResponse,
    GenerateJdRequest,
    GenerateJdResponse,
    InterviewPrepRequest,
    InterviewPrepResponse,
)
from app.services.llm_service import generate_cover_letter, generate_interview_prep, generate_jd

router = APIRouter(prefix="/ai", tags=["Copilot"], dependencies=[Depends(verify_internal_api_key)])


@router.post("/generate-jd", response_model=GenerateJdResponse)
def create_jd(payload: GenerateJdRequest):
    return generate_jd(payload)


@router.post("/cover-letter", response_model=CoverLetterResponse)
def create_cover_letter(payload: CoverLetterRequest):
    return generate_cover_letter(payload)


@router.post("/interview-prep", response_model=InterviewPrepResponse)
def create_interview_prep(payload: InterviewPrepRequest):
    return generate_interview_prep(payload)
