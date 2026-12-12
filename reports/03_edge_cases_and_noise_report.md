# Edge Cases, Fallback & Noise Report

## 1. Scope Tested
- **Noisy / HTML / Unicode Inputs:** HTML tags, emojis, extra whitespace (`<div>Python</div> 🚀🔥 ...`).
- **Boundary & Validation:** Empty/too-short resume text (`< 20` chars on `/ai/ats-score`, `< 30` chars on `/api/v1/seeker/resume/analyze`).
- **Scanned / Image PDFs (Visual / OCR Boundary):** `text_extractor.py` rejects scanned/unreadable PDFs (`< 40` extractable chars) with clear `400` error instead of crashing.
- **Service Fallback:** `server/src/integrations/aiClient.ts` deterministic fallback when Python `ai-service` is unreachable in isolated unit/integration runs.

## 2. Observed Test Results
- `test_edge_cases_noise_unicode_and_short_input`: **PASSED** (noisy input extracted `Python`; `"hi"` returned `422`).
- `rejects empty or too-short resume analysis input` (`server` Vitest): **PASSED** (`400` returned).
- `aiClient match & fallback (Unit)` (`server` Vitest): **PASSED** (deterministic fallback computed `>= 60` score and identified `Docker` gap when `localhost:8000` was not running inside Vitest).
- `handles SQLi/XSS-like search input safely without 500 error`: **PASSED** (`200` returned safely).
