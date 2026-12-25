# Creativity & Differentiated Adaptive Pedagogy (`docs/aibc/CREATIVITY_AND_DIFFERENTIATION.md`)

**Criterion B Target:** Adaptive pedagogy and multilingual instruction (`Challenge 3.1: Creativity`).  
**Date:** 2026-12-25

---

## 1. Contextual 4-Quadrant Bloom x Latency Engine Audit

Implemented in `src/lib/ai-agents.ts` (`runDifficultyControllerAgent` & `computeContextualLatencyBounds`) and verified via `npm run test:aibc`:

| Quadrant | Condition (Default / Contextual) | Pedagogical Action | Educational Rationale |
|---|---|---|---|
| **Q1: Fast + Correct** | `correct && latencyMs <= fluencyMs` | Increment Bloom `min(6, current + 1)`, Mastery `+10` | Concept fluently mastered; escalate cognitive demand upward |
| **Q2: Slow + Correct** | `correct && latencyMs > fluencyMs` | Hold Bloom, tag `high_cognitive_load`, Mastery `+6` | Accurate reasoning under heavy cognitive load; stabilize fluency before advancing |
| **Q3: Fast + Wrong (Slip/Guess)** | `!correct && latencyMs <= slipMs` | Hold Bloom, tag `probable_slip_or_guess`, reveal targeted hint | Avoids punishing an impulsive misclick or slip with trivial questions; supports impulse regulation |
| **Q4: Slow + Wrong (Conceptual Gap)** | `!correct && latencyMs > slipMs` | Step down `max(1, current - 1)`, flag `reteachRecommended: true` | Genuine conceptual difficulty; scaffolds downward with grounded textbook passage citations |

### Accessibility & Fairness Safeguards Inspected
- Prompt word length adjustment: prompts exceeding `20` words add `+180ms/word` (up to `+8,000ms` reading allowance).
- Cognitive complexity adjustment: Bloom `>= 4` adds `+1,500ms` per tier above L3.
- Accessibility extended-time multiplier (`extendedTime: true`): applies `1.5x` to both `slipMs` (`5,250ms`) and `fluencyMs`.
- Verified in `npm run test:aibc`: a 55-word Bloom-5 problem under `extendedTime: true` solved in `20.0s` correctly classifies as `fast_correct` (`fluencyMs = 34,950ms`).

---

## 2. Personalization, Socratic Hints & Spaced Retrieval

- **Concept Dependency Graph (`TOPIC_GRAPH`):** Physics and Chemistry topics link explicit `prerequisiteIds` verified for zero dangling edges.
- **Spaced Retrieval Scheduler (`getDueReviewTopics`):** Ranks review priorities by combining mastery gap (`100 - masteryPct`), active misconception count (`+15` per tag), and untested diagnostic status (`+10`).
- **3-Tier Socratic Hint Ladder (`SocraticTutorAgent`):** Guides step-by-step discovery before disclosing final answers.
- **Teacher / Admin Override Governance:** Supports explicit `teacherOverride` (`targetBloom`, `focusTopicId`) in `LearnerMemory` for human-in-the-loop control.

---

## 3. Multilingual Bangla-English Instruction & Legacy OCR Innovation

- **Unicode Cleanliness & Bijoy Recovery (`pdf-bijoy-detector.ts`):** Many official Bangladesh educational PDFs embed corrupted legacy Bijoy ANSI glyph strings. Learnescape detects marker collisions (`12` markers caught in automated test) and routes page scans to Gemini Vision (`/ocr`) for clean Unicode Bangla + LaTeX math recovery.
- **Exact Math Rendering:** `MathText` + `MathKeyboardInput` enforce KaTeX + `mhchem` formatting (`11/11` math fixtures pass) across hints, questions, and feedback.
- **Spatial 3D Escape Workflow & Custom PDF-to-3D Builder:** Any student-uploaded PDF, textbook image, or concept prompt compiles via `/analyze-upload` + `/generate-game` into a playable 5-station 3D escape room with Bangla voice guidance ("সাথী").

---

## 4. Honest Capability Comparison vs Existing Approaches

| Capability | Learnescape (Observed in Code) | Traditional LLM Chatbots (e.g. generic wrappers) | Conventional LMS / Quiz Apps | International AI Tutors (e.g. Khanmigo / Century Tech) |
|---|---|---|---|---|
| **Response Latency x Accuracy Split** | **Yes** (`3.5s` slip protection + reading-adjusted fluency bound) | None | None | Partial mastery heuristics; no public slip protection |
| **Bangla Legacy Bijoy PDF OCR + LaTeX** | **Yes** (automated detector + Vision recovery) | No | No | English-first |
| **Grounded Rag + Abstention Cutoff** | **Yes** (`0.14` local similarity gate + Worker citations) | Often hallucinates when ungrounded | Manual static bank | Curated closed library only |
| **Custom PDF -> 5-Station 3D Escape Game** | **Yes** (`src/lib/game-builder-pipeline.ts`) | Text only | Static 2D forms | Text / 2D widgets |
| **Verified Customer Base (Honest Limit)** | **Pre-revenue prototype (`N=0` paid schools)** | Varies by vendor | High institutional base | Established paid school base |
