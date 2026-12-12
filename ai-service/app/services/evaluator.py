import re


def evaluate_retrieval_metrics(ranked_ids: list[str], relevant_ids: set[str], k: int = 3) -> dict[str, float]:
    """Computes Precision@K, Recall@K, and Mean Reciprocal Rank (MRR) for hybrid search."""
    if not ranked_ids or not relevant_ids or k <= 0:
        return {"precision_at_k": 0.0, "recall_at_k": 0.0, "mrr": 0.0}

    top_k = ranked_ids[:k]
    hits = sum(1 for item in top_k if item in relevant_ids)
    precision_at_k = round(hits / len(top_k), 4)
    recall_at_k = round(hits / len(relevant_ids), 4)

    mrr = 0.0
    for idx, item in enumerate(ranked_ids, start=1):
        if item in relevant_ids:
            mrr = round(1.0 / idx, 4)
            break

    return {
        "precision_at_k": precision_at_k,
        "recall_at_k": recall_at_k,
        "mrr": mrr,
    }


def evaluate_generation_hallucination(generated_text: str, allowed_entities: list[str]) -> dict[str, object]:
    """Checks generated output for ungrounded salary/numeric claims or missing expected entities."""
    text = generated_text or ""
    lower = text.lower()
    grounded_count = sum(1 for ent in allowed_entities if ent.lower() in lower)
    fabricated_salary = bool(re.search(r"(\$|₹|usd|lpa)\s*\d+", lower))

    risk = "LOW"
    if fabricated_salary or (allowed_entities and grounded_count == 0):
        risk = "HIGH"

    return {
        "hallucination_risk": risk,
        "grounded_entities": grounded_count,
        "total_expected_entities": len(allowed_entities),
        "fabricated_salary_detected": fabricated_salary,
    }


def judge_tone_and_persona(generated_text: str, expected_persona: str = "professional_recruiter") -> dict[str, object]:
    """LLM-as-a-Judge style rubric evaluating professionalism, structure, and persona alignment."""
    text = (generated_text or "").strip()
    lower = text.lower()
    score = 4

    if len(text) >= 100:
        score += 2
    if not any(slang in lower for slang in ["bro", "lol", "wtf", "yo!"]):
        score += 2
    if expected_persona == "professional_recruiter" and (
        "responsibilities" in lower or "hiring" in lower or "experience" in lower
    ):
        score += 2
    elif expected_persona == "professional_candidate" and ("sincerely" in lower or "excited" in lower):
        score += 2

    return {
        "persona": expected_persona,
        "judge_score": min(10, score),
        "verdict": "PASS" if score >= 8 else "NEEDS_REVIEW",
    }
