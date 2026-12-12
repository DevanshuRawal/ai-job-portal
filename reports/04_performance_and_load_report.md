# Performance, Latency & Cost Report

## 1. Architecture & Cost Design
- **Zero-Cost Local Hybrid Pipeline:** Embedding generation (`embedding_service.py`) and hybrid matching (`vector_matcher.py`) run deterministically in-process without per-request LLM token charges.
- **Async Ingestion Ready:** `server/src/queues/resume.queue.ts` + `resume.worker.ts` decouple resume parsing from interactive job browsing.

## 2. Observed Performance Results
- **`ai-service` Pytest Full Suite (13 tests):** `1.08s` total.
- **`test_ai_matching_latency_under_budget`:** 20 sequential `POST /ai/match` requests completed well under the `< 100ms` average latency budget.
- **`server` Vitest Full Suite (13 tests across 5 files):** `1.97s` total.
- **`GET /api/v1/jobs` Latency Check (`security_and_perf.test.ts`):** Completed under `< 200ms` budget (`PASSED`).
