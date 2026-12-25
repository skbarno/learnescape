# AI Evaluation, Guardrails & Curriculum Grounding Report (`docs/aibc/AI_EVALUATION_REPORT.md`)

**Scope:** Factual grounding, abstention behavior, mathematical correctness, Bijoy OCR fidelity, bilingual parity, and safety guardrails.  
**Date:** 2026-12-25

---

## 1. Automated Verification Summary

| Suite | Command | Scope & Items Tested | Observed Outcome |
|---|---|---|---|
| **Runtime AI & Pedagogy Suite** | `npm run test:aibc` | 15 runtime checks across 4-quadrant controller, contextual latency, spaced repetition, RAG retrieval, `0.14` abstention, PII/injection blocks, gain math, parity, Bijoy OCR, Docs CMS | **`15 / 15` PASS** |
| **KaTeX & Output Sanitizer Suite** | `npm run test:math` | 11 physics/math/chemistry formulas + 3 raw leak sanitization fixtures | **`PASS` (`11` formulas + `3` sanitizer rules)** |
| **Static Curriculum Parity CLI** | `npm run eval` | All 19 curated `QUESTION_BANK` items (`diag`, `pre`, `post`, `adp`) + 9 agents | **`100%` EN/BN Parity (`19/19`)** |
| **Full-Book 366-Page Physics RAG Test** | `docs/RAG-REPORT.md` | 30 chapter-spanning Bengali queries across Ch. 1–13 (`1,366` OCR chunks) | **`29 / 30` Top-3 Hit Rate (`96.7%`)** — Query #2 failure reported honestly (`Ch.3 p.76` returned for `Ch.1` dimensional equation) |

---

## 2. Safeguards Against Hallucination & False Confidence

1. **Deterministic Similarity Abstention (`ABSTENTION_THRESHOLD = 0.14`):** Both client `retrieveCurriculumPassages` and Cloudflare Worker `/rag-search` refuse to invent textbook citations on off-topic inputs. Verified live: `"chocolate cake frosting oven recipe"` returned `0` hits (`topScore: 0`, HTTP 200 in `26ms`).
2. **Deterministic Math Verification (`src/lib/math-checker.ts` + `mathjs`):** Quantitative answers in escape locks and Khata checks do not rely solely on LLM self-confidence; algebraic equivalence and numeric tolerance run deterministically via `mathjs`.
3. **Human Review Queue for AI-Generated Textbook Questions (`AdminWorkspaceView` + `pdf-bijoy-detector.ts`):** Draft questions generated from uploaded PDFs enter an Admin review queue with explicit edition year (`2026`), page numbers, and reported-problem resolution flags before promotion.

---

## 3. Observed Limitations & Pending Evidence

- Dynamic `/vision-grade` (handwritten Khata evaluation) and `/generate-game` quality rely on external Gemini Flash models via the Cloudflare Worker when online; offline mode clearly surfaces `local_grounded` fallback messaging rather than faking prose.
- Cross-model accuracy benchmarking on larger external handwritten student Khata corpora beyond the 10 repository sample fixtures (`tests/fixtures/khata_samples/`) remains pending multi-school human grading review.
