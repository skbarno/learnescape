# Measurable Learning Evidence & Ethical Pilot Framework (`docs/aibc/LEARNING_EVIDENCE_FRAMEWORK.md`)

**Objective:** Phase 2 Impact Infrastructure (`Pre-Test -> Intervention -> Post-Test -> Delayed Retention -> Teacher Sign-Off -> Cohort Attrition`).  
**Honesty Rule:** All infrastructure runs in production; empirical multi-school pupil cohort count currently remains **`N = 0`** (isolated from synthetic demo data).

---

## 1. End-to-End Assessment & Retention Schema (`src/lib/learner-memory.ts`)

1. **Baseline (`preScorePct`):** Administered via distinct Form A items before adaptive instruction (`rag-pipeline.ts`).
2. **Intervention (`episodicHistory[]`):** Records per-question `questionId`, `bloomLevel` (`L1–L6`), `latencyMs`, `quadrant` (`fast_correct`, `slow_correct`, `fast_wrong_slip`, `slow_wrong_gap`), `misconceptionTag`, `whyThisQuestion`, and timestamp.
3. **Immediate Post-Assessment (`postScorePct`):** Administered via Form B (zero duplicate question IDs vs Form A). Hake Normalized Gain computed via `computeNormalizedGain(pre, post)`.
4. **Delayed Retention Check (`retentionScorePct`, `retentionTestedAt`):** Stored per topic via `recordDelayedRetentionScore(memory, topicId, pct)` alongside spaced retrieval priority (`getDueReviewTopics()`).
5. **Traceable Audit Exports (`ImpactAndEvaluationPanel.tsx`):** Exports both cohort-compatible **CSV** and question-level **Audit JSON** (`learnescape-audit-trail-<handle>.json`) showing exact timestamps, methodology, Bloom trajectory, and misconception tags.
6. **Cohort Pilot & Attrition Analytics (`summarizePilotCohort()`):** Reports `totalEnrolled`, `completedPrePostCount`, `attritionPreOnlyCount`, `attritionRatePct`, `avgNormalizedGainG`, `avgRetentionPct`, and `teacherVerifiedCount` using pseudonymized handles (`anon_...`).

---

## 2. Reproducible Synthetic Scenario vs Real-World Pilot Gap
- **Synthetic Benchmark (`isSimulation: true`):** 30 learners, `+0.639` normalized gain delta vs fixed Bloom 3; Khata 25-plate symbolic validation (`25/25`).
- **Required Real-World Evidence (`Category C / D`):** Execute consented 30-day Dhaka classroom pilot (`N >= 30`, guardian sign-offs per `ETHICAL_PILOT_PROTOCOL.md`) and teacher-verified delayed retention testing (Day 14).
