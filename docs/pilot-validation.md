# Pilot Learning Validation Protocol (`docs/pilot-validation.md`)

**Product:** Learnescape (`https://learnescape.web.app/`)  
**Track:** International AI Builders Congress 2026 — LearnSphere AI (Challenge 3.1: AI Teacher)  
**Document Purpose:** Defines the formal empirical study design, comparable Pre/Post assessment methodology, bias mitigation rules, and minors privacy protocol required to establish causal learning gains beyond our initial founder-reported cohort.

---

## 1. Target Learner Group & Subject Selection
- **Primary Target Group:** Bangladesh Secondary & Higher Secondary students (`Class 6–12`, initial flagship evaluation scoped to **Class 9–10 Physics & Chemistry**, ages 13–17).
- **Flagship Chapter Selection:**
  1. NCTB Class 9–10 Physics Ch. 1: *Physical Quantities & Measurement* (vernier caliper, micrometer screw gauge zero error, SI units, derived formulas).
  2. NCTB Class 9–10 Physics Ch. 2: *Motion / Kinematics* ($v = u + at$, $s = ut + \frac{1}{2}at^2$, sign conventions, deceleration).
  3. NCTB Class 9–10 Physics Ch. 4: *Work, Power & Energy* ($E_k = \frac{1}{2}mv^2$, $E_p = mgh$, conservation & efficiency).
  4. NCTB Class 9–10 Chemistry Ch. 5: *Chemical Bonding* (ionic/covalent Lewis structures).
- **Aligned Learning Objectives:** Each topic maps directly to `TOPIC_GRAPH` prerequisites (`src/lib/rag-pipeline.ts`) and Bloom Cognitive Levels `L1 (Remember)` through `L6 (Create)`.

---

## 2. Comparable Assessment Design (No Artificial Score Inflation)
- **Strict Equivalence Principle:** Pre-Test (**Form A**) and Post-Test (**Form B**) measure identical learning objectives at matched Bloom distributions (`L2`–`L4`), numeric complexity, and bilingual clarity (`100%` EN/BN parity verified via `npm run eval`).
- **Prohibition on Difficulty Drift:** Form B (Post-Test) MUST NEVER be made easier than Form A (Pre-Test). Both forms use parallel isomorphic structure (e.g., Form A tests kinetic energy doubling velocity while Form B tests kinetic energy halving mass/doubling velocity across distinct constants).
- **Modalities:** Multiple-choice conceptual items (`Chamber 1`), quantitative instrument calibration (`Vernier / Screw Gauge`), and 4-part Creative Questions (`ক, খ, গ, ঘ` + handwritten `Khata` step validation).

---

## 3. Study Execution Protocol (Pre -> Intervention -> Post -> Retention)
1. **Consent & Onboarding:** Learners or participating partner institutions acknowledge the concise privacy notice. Learners under 13 require verifiable guardian or institutional consent (`signup` + feedback gate).
2. **Pre-Test (Baseline, `pretest_completed`):** Completed prior to 3D mission or AI tutoring without hints or re-teaching. Recorded cleanly against pseudonymous learner ID (`anon_xxxxxx`).
3. **Learning Intervention:** Learner completes the 3D Science Lab / adaptive chapter module using the 4-Quadrant Bloom x Latency controller (`3.5s` rapid-guess slip protection vs `>14s` fluency scaffolding), curriculum-cited RAG (`0.14` abstention gate), and Sathi Bangla native voice coaching.
4. **Immediate Post-Test (`posttest_completed`):** Administered using Form B upon module completion.
5. **Delayed Retention Check (`retentionScorePct`, optional 7–14 days later):** Re-tests retention decay without immediate prior cramming (`recordDelayedRetentionScore` in `src/lib/learner-memory.ts`).

---

## 4. Matched Learner Analysis & Normalized Gain Formula
- **Matched Inclusion Criterion:** Only learners who complete BOTH Form A (Pre) and Form B (Post) on identical target objectives without missing item responses enter the gain cohort (`analyzeMatchedAssessments` in `src/lib/pilot-evidence.ts`).
- **Formula:**
  $$\text{Normalized Gain } g = \frac{\text{Post} - \text{Pre}}{\text{Max} - \text{Pre}}$$
  where $\text{Max} = 100\%$.
- **Edge-Case Rules:**
  - If $\text{Pre} = 100\%$ (ceiling score), the denominator $(\text{Max} - \text{Pre}) = 0$ is undefined; that participant is reported explicitly under `edgeCasesCeilingCount` rather than dividing by zero or biasing mean $g$.
  - If $\text{Post} < \text{Pre}$, negative $g$ is preserved transparently (never clamped to zero).
- **Missing Data & Attrition Reporting:** Learners completing only Pre-Test are tracked explicitly (`attritionPreOnlyCount` & `attritionRatePct` via `summarizePilotCohort` in `src/lib/learner-memory.ts`), never dropped silently.

---

## 5. Planned Comparison Arm (Learnescape vs Conventional Study)
- To isolate causal pedagogy lift from practice/retesting effects, the institutional pilot protocol allocates matched classrooms into two arms on identical Class 9 Physics objectives:
  - **Treatment Arm:** Learnescape Adaptive 3D AI Teacher (`4-quadrant latency adaptation + cited RAG + Sathi voice + Khata feedback`).
  - **Comparison Arm:** Conventional textbook exercise + static non-adaptive quiz (`fixed difficulty`, no latency-based hint vs re-teach split).
- *(Note: Today only an isolated 30-learner **simulation benchmark** exists for algorithmic regression via `npm run eval:comparative`; empirical classroom arm testing awaits consented school cohorts.)*

---

## 6. Correlation vs Perceived Improvement vs Demonstrated Improvement
Learnescape's validation framework strictly forbids conflating three separate tiers of evidence:
1. **Usage / Adoption Metrics** (`37/40 = 92.5%` engaged, `27/40 = 67.5%` returning): Show product interest & retention, NOT learning efficacy.
2. **Perceived Improvement (Self-Reported Feedback):** Likert `1–5` ratings collected via `/pilot-evidence` show subjective satisfaction and clarity, NOT objective mastery gain.
3. **Demonstrated Learning Improvement:** Exists ONLY when matched pre/post assessment scripts show positive, reproducible shifts on Form A vs Form B scores with honest sample size (`N`) and attrition disclosure.

---

## 7. Ethical Governance, Limitations & Potential Biases
- **Identified Biases:** Early voluntary cohort novelty effect, self-selection into optional tutoring tools, unproctored remote completion risk, and initial pre-telemetry tallying without timestamped logs.
- **Minors Data Sovereignty:** Pseudonymous `anon_xxxxxx` identifiers in Firestore (`pilot_events`, `pilot_feedback`); real names, phone numbers, emails, and NIDs are scrubbed via `GuardrailAgent` and disallowed by Firestore rules. Data export (`JSON/CSV`) and full account purge (`/security`) operate cleanly.
