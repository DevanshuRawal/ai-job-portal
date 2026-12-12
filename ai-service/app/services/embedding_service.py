import hashlib
import math
import re
from app.core.config import settings


def generate_embedding(text: str, dim: int | None = None) -> list[float]:
    """Deterministic normalized feature-hashed embedding vector for fast local semantic similarity."""
    target_dim = dim or settings.EMBEDDING_DIM
    vec = [0.0] * target_dim
    tokens = re.findall(r"[a-zA-Z0-9+#.]{2,}", (text or "").lower())
    if not tokens:
        return vec

    for token in tokens:
        digest = int(hashlib.sha256(token.encode("utf-8")).hexdigest(), 16)
        idx = digest % target_dim
        sign = 1.0 if ((digest >> 8) & 1) == 0 else -1.0
        vec[idx] += sign

    norm = math.sqrt(sum(v * v for v in vec))
    if norm == 0:
        return vec
    return [round(v / norm, 6) for v in vec]


def cosine_similarity(a: list[float], b: list[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return max(0.0, min(1.0, (dot / (norm_a * norm_b) + 1.0) / 2.0))
