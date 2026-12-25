# Learning Assessment & Normalized Gain Validation (`docs/LEARNING-VALIDATION.md`)

**Core Implementation:** `src/lib/pilot-evidence.ts` (`analyzeMatchedAssessments`), `src/lib/learner-memory.ts` (`computeNormalizedGain`, `summarizePilotCohort`), `src/lib/ai-agents.ts` (`runDifficultyControllerAgent`).

---

## 1. Existing Assessment Engine Audit Findings
1. **Curated Question Bank:** `QUESTION_BANK` in `src/lib/rag-pipeline.ts` provides `19` bilingual (`en` + `bn`) items across `Physics` and `Chemistry`, including dedicated equivalent baseline (`variant: "pre"`) and post-intervention (`variant: "post"`) items.
2. **Traceable Attempt Logs:** Every adaptive answer creates an `EpisodicAttempt` (`timestamp`, `topicId`, `questionId`, `bloomLevel`, `correct`, `latencyMs`, `quadrant`, `whyThisQuestion`).
3. **Why Early `N = 40` Reported Scores Cannot Yet Compute Verified Gain:**
   - The founder reported `30/40 (75.0%)` participants completed both Pre-Test and Post-Test.
   - However, those `30` learners used early ad-hoc sessions before automated pseudonymous Firestore logging (`pilot_events`) was attached; therefore, `0` individually matched Form A -> Form B digital answer pairs exist in the current repository storage.
   - **Action Taken:** `/pilot-evidence` and `/pilot-evidence/report` explicitly display *"Learning Score Improvement Has Not Yet Been Verified From Digital Records"* whenever `matchedCount === 0` — guaranteeing zero synthetic substitution.

---

## 2. Normalized Learning Gain Mathematics & Edge Cases
For matched learners (`avgPrePct !== null && avgPostPct !== null && totalAttempts > 0`):

$$g = \frac{\text{Post-Test \%} - \text{Pre-Test \%}}{100 - \text{Pre-Test \%}}$$

- **Ceiling Score Edge Case (`Pre >= 100%`):** Excluded from mean $g$ calculation (avoiding `0/0` NaN or artificial `1.0` inflation) and reported transparently via `edgeCasesCeilingCount` with label `"ceiling"`.
- **Negative Change (`Post < Pre`):** Preserved faithfully (`negative g`).
- **Synthetic Demo Separation:** `analyzeMatchedAssessments()` strips all rows linked to `tanvir-09` or `demo_synthetic` (`isSynthetic: true`) so synthetic baseline trajectories shown on `/demo` never pollute verified learning metrics.

---

## 3. Adaptive Learning Telemetry Verification
Live adaptive decisions are emitted across the application using 10 strictly schema-validated events (`pilot_events` in Firestore):
- `pretest_completed` & `posttest_completed`
- `adaptive_hint_triggered` (student hints + rapid `<= 3.5s` guess slips)
- `adaptive_reteach_triggered` (`slow_wrong_gap > 3.5s` step-down with textbook passage retrieval)
- `bloom_level_advanced` (`fast_correct <= 14s` escalating Bloom `L -> min(6, L+1)`)
- `ai_feedback_received` (Worker RAG tutor synthesis & Khata Vision rubric grading)
- `lesson_started`, `lesson_completed`, `user_engaged`, `user_returned`

Clients CANNOT write arbitrary verified test percentage scores into `pilot_events` — enforced directly in `firestore.rules` via field allowlisting.
