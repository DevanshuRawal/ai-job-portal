import os


class Settings:
    AI_INTERNAL_API_KEY: str = os.getenv("AI_INTERNAL_API_KEY", "internal-ai-dev-key")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    EMBEDDING_DIM: int = 128


settings = Settings()
