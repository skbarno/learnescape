# Impact Validation & Learning Gains Methodology (`docs/aibc/IMPACT_VALIDATION.md`)

**Criterion A Target:** Learning gains and inclusion (`Challenge 3.1: Impact`).  
**Verification Status Date:** 2026-12-25

---

## 1. Scientific Outcome Measurement Framework

Learnescape separates **engagement** (3D XP, coins, escape completion time) from **measured learning gains**. Engagement alone is never cited as evidence of mastery.

| Construct | Measurement Instrument | Calculation / Scale | Source Code Reference |
|---|---|---|---|
| **Baseline Knowledge** | Pre-Test Form A (topic-specific items distinct from Post-Test) | Score `0–100%` stored per learner & topic | `src/lib/rag-pipeline.ts`, `src/lib/learner-memory.ts` |
| **Post-Intervention Knowledge** | Post-Test Form B (equivalent Bloom range, zero duplicate item IDs) | Score `0–100%` stored after adaptive intervention | `src/lib/learner-memory.ts` (`postScorePct`) |
| **Learning Gain** | Hake Normalized Learning Gain | `g = (post - pre) / (100 - pre)` (edge guard for `pre=100` verified) | `computeNormalizedGain()` |
| **Concept Mastery & Retention** | Per-topic Bloom tier (`L1–L6`) + Spaced Review Queue (`getDueReviewTopics`) | Priority weighted by `(100 - masteryPct) + 15 * misconceptions` | `src/lib/ai-agents.ts` |
| **Misconception Reduction** | Tag decay (`rapid_guess_slip`, `conceptual_gap_needs_scaffold`, `high_cognitive_load`) | Tracked across episodic attempts | `LearnerMemory.episodicHistory` |
| **Time-to-Mastery** | Cumulative `timeOnTaskSec` & contextual latency per Bloom tier | Elapsed milliseconds per prompt turn | `runProfileAndProgressUpdate()` |

---

## 2. Observed Baseline vs Simulation Results (Strictly Separated)

### A. Verified Deterministic Simulation Baseline (`npm run test:aibc` / `evaluation-harness.ts`)
- **Label:** `Simulated Cohort Evaluation (Not Real Student Data)` (`isSimulation: true`)
- **Sample:** 30 simulated learners, 8 turns each (`seed = 4219`, reproducible)
- **Measured Delta:** **`+0.639` normalized gain delta (`deltaNormalizedGainG`)** comparing 4-Quadrant Bloom x Latency adaptation vs fixed Bloom-3 difficulty without slip protection.
- **Limitation:** Mathematical model validating policy convergence only — never presented as empirical field efficacy.

### B. Real School / Coaching Pilot Infrastructure
- **Status:** Infrastructure ready; empirical multi-school sample count currently **`N = 0` (Pending independent pilot)**.
- **Implemented Ethics & Pilot Workflow:**
  - Consent-gated onboarding + under-13 parental consent confirmation (`src/components/auth/SignupView.tsx`).
  - Public pseudonym-only handles (`@username`, real names never exposed on leaderboards).
  - Cohort join codes (`cohortCode`) & CSV export in `/app/tutor` and `/admin` (`PilotCohortRow`) strictly segregated from synthetic demo storage (`learnescape_synthetic_memory_v1` vs `learnescape_real_memory_v1`).

---

## 3. Educational Inclusion Audit

- **Bangla-First Access:** All primary student interfaces run cleanly in Unicode Bangla (`bn`) with toggleable English (`en`), `100%` bilingual item parity (`19/19` curated bank + dynamic bilingual prompts), and **Sathi human-native Bangla TTS** (`public/audio/sathi/*.wav` + Worker `/tts`).
- **Reading-Speed & Accessibility Latency Fairness:** `computeContextualLatencyBounds()` scales expected fluency time dynamically by prompt word length, Bloom depth (`>= 4`), and an optional `extendedTime` (`1.5x`) accommodation so slow readers, low-connectivity mobile learners, or assistive-technology users are not misclassified as lacking mastery.
- **Offline / Low-Bandwidth Support:** Static export shell works at low bandwidth and degrades cleanly to `local_grounded` textbook passage mode when AI network connectivity is unavailable.
