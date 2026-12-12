from io import BytesIO
from pypdf import PdfReader


def extract_text_from_pdf_bytes(data: bytes) -> str:
    reader = PdfReader(BytesIO(data))
    parts = [page.extract_text() or "" for page in reader.pages]
    cleaned = " ".join(" ".join(parts).split())
    if len(cleaned) < 40:
        raise ValueError("PDF appears scanned or unreadable (too little extractable text).")
    return cleaned
