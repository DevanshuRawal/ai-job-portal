# Retrieval Test & Retrieval Evaluation Report

## 1. Scope & Architecture Tested
- **Hybrid Search & Matching:** `ai-service/app/services/vector_matcher.py` (`compute_hybrid_match`, `search_talent`) combining feature-hashed cosine similarity (`embedding_service.py`) + deterministic skill overlap + experience-range scoring.
- **Data Ingestion & Chunking:** `ai-service/app/services/chunker.py` (`clean_ingestion_text`, `chunk_text`, `fit_context_window`).

## 2. Observed Test Results
- `test_chunking_splits_long_resume_with_overlap`: **PASSED** (600-word resume split into overlapping chunks of 200 words with 40-word overlap verified).
- `test_context_window_truncates_safely_within_budget`: **PASSED** (bounded output `<= 1500` chars).
- `test_retrieval_metrics_precision_recall_mrr`: **PASSED** (`Precision@2 = 1.0`, `Recall@2 = 1.0`, `MRR = 1.0`).
- `test_hybrid_match_scores_and_identifies_missing_skills`: **PASSED** (score `>= 60`, missing skill `Docker` identified).
- `test_semantic_talent_search_ranks_best_candidate_first`: **PASSED** (ranked `Node.js + React + TypeScript` candidate #1 for `"Node React fintech engineer"`).
- `GET /api/v1/jobs/recommended` (Integration): **PASSED** (returned ranked jobs for `candidate@jobportal.dev`).
