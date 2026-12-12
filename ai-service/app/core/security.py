from fastapi import Header, HTTPException, status
from app.core.config import settings


def verify_internal_api_key(x_internal_key: str | None = Header(default=None)):
    if settings.AI_INTERNAL_API_KEY and x_internal_key != settings.AI_INTERNAL_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing internal AI API key",
        )
