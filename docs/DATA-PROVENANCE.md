# Data Provenance & Verification Registry (`docs/DATA-PROVENANCE.md`)

**Core Principle:** Every statistic rendered on `learnescape.web.app` belongs to one of four strictly isolated provenance categories so AIBC judges, partner institutions, and researchers can audit claims immediately.

---

## 1. Provenance Taxonomy Across Learnescape

| Category Tag | Meaning | Where Used | Can It Claim Verified Learning Gain? |
|---|---|---|---|
| **1. Owner-Reported Baseline** (`owner_reported_unverified`) | Early aggregate headcounts tallied by the founder (`40` total / `37` engaged / `31` lessons / `30` pre+post / `34` adaptive / `27` returning). | `/pilot-evidence`, `/pilot-evidence/report`, `/presentation`, `docs/USER-RESEARCH.md` | **No** — proves early adoption interest & reported participation only. |
| **2. Verified System Telemetry** (`verified_system_telemetry`) | Live schema-validated, deduplicated pseudonymous events stored in Firestore `pilot_events` + local runtime storage across all 10 required event types. | `/pilot-evidence`, `/pilot-evidence/report`, `/admin?tab=pilot-feedback` | **Usage Only** — proves live engagement, hint/reteach triggers, Bloom shifts & returning sessions. |
| **3. Verified Matched Assessment** (`verified_matched_assessment`) | Non-synthetic Pre-Test (`Form A`) and Post-Test (`Form B`) matched score records tied to `anon_xxxxxx` trajectories and `summarizePilotCohort`. | `/pilot-evidence`, `/pilot-evidence/report`, `/app/tutor` | **Yes** — currently **`N = 0` matched digital pairs** (truthfully labeled pending until real students log both forms). |
| **4. Simulation / Modeled Scenarios** (`simulation_only` / `modeled_assumptions`) | Reproducible `30`-learner algorithmic simulations (`npm run eval`, `eval:comparative`), `25` synthetic Khata plates (`VISION-BENCHMARK.md`), and `$100.1M ARR` SaaS pricing model (`FDE-G7`). | `/demo`, `/docs`, `/presentation`, `COMPARATIVE_EVALUATION.md` | **No** — benchmarks algorithm & unit-economics architecture only, never presented as live student outcomes. |

---

## 2. Safeguards Preventing Cross-Contamination
- `loadRealPilotCohortRecords()` excludes synthetic `demo_synthetic` and `tanvir-09` IDs when passed to `analyzeMatchedAssessments()`.
- `recordPilotEvent()` exits early (`return null`) when `isSynthetic === true`.
- `firestore.rules` rejects client writes to `pilot_events` that attempt to inject arbitrary exam score fields (`rawScorePct`, `verifiedScore`) or raw email/phone strings inside `learnerPseudoId`.
- `submitPilotFeedback()` runs `GuardrailAgent` PII scrubbing on all optional text fields before writing `pilot_feedback`.
