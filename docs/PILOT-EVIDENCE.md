# Learnescape Pilot Evidence & AIBC 2026 Traceability (`docs/PILOT-EVIDENCE.md`)

**Live Analytics Dashboard:** `https://learnescape.web.app/pilot-evidence`  
**Formal Printable Report (PDF/CSV):** `https://learnescape.web.app/pilot-evidence/report`  
**Rule:** Zero fabricated metrics, zero inflated competition scores, strict provenance labeling on every claim.

---

## 1. Mapping Pilot & Technical Evidence to the 5 Official AIBC Challenge 3.1 Criteria

### 1.1 Impact (Learning Gains & Inclusion)
- **What is being claimed:** Learnescape demonstrates strong early user engagement (`37/40 = 92.5%`), module completion (`31/40 = 77.5%`), and bilingual Bangla/English STEM accessibility (`100%` parity), while providing automated matched Pre/Post normalized gain & attrition infrastructure.
- **Supporting evidence:**
  - Reported early cohort tally (`N = 40`): `37/40` engaged (`92.5%`), `31/40` lesson completion (`77.5%`), `30/40` Pre+Post participation (`75.0%`), `27/40` returning (`67.5%`).
  - Live `pilot_events` Firestore instrumentation (`src/lib/pilot-evidence.ts`) + matched normalized gain & attrition calculator (`analyzeMatchedAssessments`).
  - Live WCAG checks (`7/7` routes `0px` mobile overflow, `0` unlabeled inputs) & Sathi native Bangla voice guide.
- **Evidence source:** Owner-reported early cohort summary (`REPORTED_USER_COHORT`) + `src/lib/pilot-evidence.ts` + `src/lib/learner-memory.ts` + `aibc-live-audit.mjs`.
- **Verification status:** Adoption counts = **Owner-Reported (Unverified by item logs)**; Technical measurement & bilingual parity infrastructure = **Verified Automated (`15/15 test:aibc`, `19/19 eval`)**; Empirical matched score gain = **Pending digital matched score collection**.
- **Limitations:** Item-level Pre/Post answer scripts for the `30/40` early batch were not captured digitally in Firestore; causal randomized trial is pending partner schools.
- **How a judge can verify:** Open `/pilot-evidence` Section A–C, inspect `/pilot-evidence/report` (export CSV/JSON), or complete Pre/Post forms inside `/app/tutor`.

### 1.2 Creativity (Adaptive Pedagogy & Multilingual Workflows)
- **What is being claimed:** Contextual 4-Quadrant Bloom x Response-Latency controller (`3.5s` rapid-guess slip protection vs `>14s` conceptual gap step-down), 9 single-responsibility agents, Bijoy legacy font recovery, instant PDF-to-3D escape generator, and grounded `0.14` abstention RAG.
- **Supporting evidence:**
  - Reported `34/40` (`85.0%`) users utilized AI adaptive learning/feedback (`REPORTED_USER_COHORT`).
  - Deterministic unit tests covering Q1–Q4 quadrants, extended-time latency bounds, spaced review scheduling (`run-aibc-suite.mjs`), and live Worker `/generate-game` (`Playwright Test #4`).
- **Evidence source:** `src/lib/ai-agents.ts`, `src/lib/game-builder-pipeline.ts`, `scripts/eval-comparative.mjs`.
- **Verification status:** Algorithmic mechanism = **Verified Automated (`15/15` + E2E)**; `34/40` adaptive usage count = **Owner-Reported**.
- **Limitations:** Head-to-head empirical classroom study against commercial tutors has not yet been conducted (`npm run eval:comparative` is explicitly labeled a deterministic simulation).
- **How a judge can verify:** Visit `/demo` (interact with slow/fast wrong triggers and `Why this question?`) or inspect `pilot_events` adaptive counters on `/pilot-evidence`.

### 1.3 Validity & Commercial Viability
- **What is being claimed:** Multi-modal stem assessment fidelity (MCQ, 4-part CQ, 3D Vernier caliper, KaTeX, hybrid Gemini Vision + `mathjs` Khata grading) paired with low-COGS edge architecture and transparent pre-revenue scaling assumptions.
- **Supporting evidence:** `25/25` deterministic Khata plate benchmark (`100%` Acc/Prec/Recall), `12/12` live Worker `/vision-grade` probes (`100%` exact match via updated parser, `2,786ms` avg), `29/30` 366-page Physics RAG retrieval report (`docs/RAG-REPORT.md`), and authentic consent-moderated feedback queue (`/pilot-evidence`).
- **Evidence source:** `docs/VISION-BENCHMARK.md`, `docs/aibc/UNIT_ECONOMICS.md`, `docs/RAG-REPORT.md`.
- **Verification status:** Synthetic Khata & Physics RAG = **Verified Benchmark**; Authentic feedback system = **Implemented (empty until new user submissions arrive)**; Commercial revenue/LOIs = **Modeled Pre-Revenue (0 paying sales)**.
- **Limitations:** Khata benchmark uses synthetic Chromium handwritten plates rather than noisy pupil smartphone photos; `0` signed B2B institutional contracts to date.
- **How a judge can verify:** Inspect `/data`, `/pilot-evidence` Section E, `/presentation`, and `docs/VISION-BENCHMARK.md`.

### 1.4 Relevance & Technical Excellence
- **What is being claimed:** Curriculum-honest Class 9–10 Physics/Chemistry core with universal Class 1–12 / custom upload-to-3D support, edge secret isolation (`GEMINI_API_KEY` solely in Cloudflare Worker), strict `firestore.rules` schema validation (`pilot_events`, `pilot_feedback`, `public_testimonials`, `multiplayer_rooms`, `friend_invites`), and clean `TypeScript` / `Playwright` test coverage.
- **Supporting evidence:** Static `out/` build (`0` secret matches), live `GET /health` + `POST /rag-search` abstention (`11ms`), `9/9` Playwright E2E including 2-browser Firestore sync, and hardened `firestore.rules`.
- **Evidence source:** `cloudflare/worker.js`, `firestore.rules`, `src/lib/firebase-client.ts`, `tests/smoke.spec.ts`.
- **Verification status:** Worker API & static build & E2E = **Verified Automated**; Production Console Google/Email OAuth (`learnescape-4c2c1`) = **Pending Owner Console Toggles**; Paid Gemini ZDR Billing = **Pending Billing Upgrade**.
- **Limitations:** Auth state inside the static build uses salted local session storage for demo/preview accounts until Console OAuth domains & IdPs are enabled.
- **How a judge can verify:** Visit `/security`, `/audit`, `/requirements`, or inspect `firestore.rules` in GitHub.

### 1.5 Presentation & Demonstration
- **What is being claimed:** Complete transparent evidence navigation (`/pilot-evidence`, `/pilot-evidence/report`, `/presentation`, `/demo`, `/docs`) demonstrating `Diagnosis -> Adaptive Lesson -> AI Feedback -> Assessment -> Progress`.
- **Supporting evidence:** Printable HTML/PDF/CSV pilot report, 27-section `/docs` hub with Drag-and-Drop & WYSIWYG CMS, `llms.txt` discovery file, and synced GitHub documentation.
- **Evidence source:** `src/components/pilot/PilotValidationReportView.tsx`, `src/components/congress/PresentationView.tsx`, `src/components/docs/DocsHubView.tsx`.
- **Verification status:** Live Web App Routes & Exports = **Verified E2E**; Video `WW6KBmRjCm4` = **Owner-Submitted (shows earlier UI build; updated walkthrough recommended)**.
- **Limitations:** Existing preliminary YouTube video does not yet show the newly added Science Lab 3D world and `/pilot-evidence` analytics portal.
- **How a judge can verify:** Navigate `/pilot-evidence`, `/pilot-evidence/report` (click Export CSV / Print PDF), and `/presentation`.
