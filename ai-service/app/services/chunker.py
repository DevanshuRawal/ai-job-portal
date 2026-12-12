import re


def clean_ingestion_text(text: str) -> str:
    """Strips HTML tags and normalizes whitespace from ingested resume/JD text."""
    no_html = re.sub(r"<[^>]+>", " ", text or "")
    return " ".join(no_html.split()).strip()


def fit_context_window(text: str, max_chars: int = 8000) -> str:
    """Bounds input text to fit safely within LLM/embedding context window budgets."""
    cleaned = clean_ingestion_text(text)
    if len(cleaned) <= max_chars:
        return cleaned
    return cleaned[:max_chars].rsplit(" ", 1)[0]


def chunk_text(text: str, chunk_size: int = 200, overlap: int = 40) -> list[str]:
    """Splits long documents into overlapping word chunks for retrieval and embeddings."""
    words = clean_ingestion_text(text).split()
    if not words:
        return []
    if len(words) <= chunk_size:
        return [" ".join(words)]

    step = max(1, chunk_size - overlap)
    chunks: list[str] = []
    for start in range(0, len(words), step):
        segment = words[start : start + chunk_size]
        if segment:
            chunks.append(" ".join(segment))
        if start + chunk_size >= len(words):
            break
    return chunks
