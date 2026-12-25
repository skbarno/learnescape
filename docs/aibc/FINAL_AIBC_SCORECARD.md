# Final Independent AIBC v4.0 Qualitative Scorecard (`docs/aibc/FINAL_AIBC_SCORECARD.md`)

**Framework:** AIBC Framework v4.0 — LearnSphere AI, Challenge 3.1: **AI Teacher**  
**Evaluation Date:** 2026-12-25 | **Commit Audited:** `learnescape.web.app` & GitHub `main`  
**Total Defensible Score:** **`80 / 100`** (`14 + 18 + 14 + 18 + 16`)  
*Strictly rejects score inflation to 95–100/100 until Category B/C/D external requirements are fulfilled.*

---

## Criterion 1 — Impact (`14 / 20`)
1. **Actual evidence:** Form A Pre-Test, Form B Post-Test, Delayed Retention (`retentionScorePct`), Hake Normalized Gain `g`, Timestamped Assessment Audit JSON/CSV, Cohort Attrition calculation (`summarizePilotCohort`), contextual `extendedTime` latency bounds, Bangla-first UI + Sathi TTS, and zero mobile overflow across 7 live routes.
2. **Evidence location:** `src/lib/learner-memory.ts`, `src/components/tutor/ImpactAndEvaluationPanel.tsx`, `docs/aibc/LEARNING_EVIDENCE_FRAMEWORK.md`, `docs/aibc/ETHICAL_PILOT_PROTOCOL.md`.
3. **Verification method:** `npm run test:aibc` (`15/15` pass), `npm run eval` (`100%` EN/BN parity), live `aibc-live-audit.mjs` (`7/7` routes `0px` mobile overflow).
4. **Current scoring anchor:** Between `10/20` (working core framework + illustrative baseline) and `15/20` (measured/piloted improvement).
5. **Next scoring anchor:** `15/20` (Demonstrated credibly piloted improvement) -> `20/20`.
6. **Remaining gap:** Empirical real-world student cohort count is currently **`N = 0`**; observed `+0.639` gain comes strictly from isolated deterministic simulation.
7. **Can gap be resolved through coding?** **No** (all measurement infrastructure is already implemented).
8. **External evidence required?** **Yes (`Category C/D`):** Consented Pre/Post/Retention testing across real secondary school learners (`N >= 30`).

---

## Criterion 2 — Creativity (`18 / 20`)
1. **Actual evidence:** Contextual 4-Quadrant Bloom x Latency controller (`3.5s` slip protection, reading-length & accessibility accommodations), Spaced Repetition due queue (`getDueReviewTopics`), Bijoy legacy PDF garbage detector (`12` markers) + Vision OCR, 3D multi-room Science Lab + instant PDF-to-3D builder, hybrid Vision + `mathjs` Khata verifier (`Chamber4KhataVision`), and 3-way comparative evaluation (`Fixed` vs `Generic LLM Chat` vs `Learnescape`).
2. **Evidence location:** `src/lib/ai-agents.ts`, `src/lib/pdf-bijoy-detector.ts`, `src/lib/evaluation-harness.ts`, `scripts/eval-comparative.mjs`, `docs/aibc/COMPARATIVE_EVALUATION.md`.
3. **Verification method:** `npm run eval:comparative` (89% modeled completion & `$0.002` session cost vs B 74% / `$0.012`), `npm run test:aibc` (`15/15`), `npm run test:e2e` Test `#4` (live PDF-to-3D in `11.6s`).
4. **Current scoring anchor:** Above `15/20` (clearly differentiated working approach backed by comparative tests).
5. **Next scoring anchor:** `20/20` (highly original, reproducibly demonstrated approach across real comparative classroom evidence).
6. **Remaining gap:** Lacks controlled human classroom comparison (`A/B` student usability study comparing Learnescape vs traditional tutoring bots).
7. **Can gap be resolved through coding?** **No** (simulated benchmark already implemented).
8. **External evidence required?** **Yes (`Category C/D`):** External student preference and outcome trials.

---

## Criterion 3 — Validity & Commercial Viability (`14 / 20`)
1. **Actual evidence:** Working MCQ, 4-part CQ, Vernier caliper, KaTeX (`11/11` fixtures), `25/25` deterministic Khata Confusion Matrix (`100%` Precision/Recall, `0%` FAR/FRR), `12/12` live Worker `/vision-grade` Confusion Matrix (`TP:5 FP:0 TN:7 FN:0`, `100%` Exact-Match Accuracy, `0%` FAR/FRR, avg `2,786ms`), `29/30` 366-page Physics RAG benchmark, `$0` adaptive/RAG turn telemetry, and Customer Discovery + Pilot Kit + B2C/B2B/Publisher unit economics (`FDE-G7 $100.1M` capacity scenario clearly marked modeled).
2. **Evidence location:** `scripts/benchmark-khata-vision.mjs`, `docs/VISION-BENCHMARK.md`, `src/components/game/Chamber4KhataVision.tsx`, `docs/aibc/UNIT_ECONOMICS.md`, `docs/aibc/CUSTOMER_DISCOVERY_AND_PILOT_FRAMEWORK.md`.
3. **Verification method:** `npm run test:math`, `node scripts/benchmark-khata-vision.mjs --worker`, `npm run test:aibc`.
4. **Current scoring anchor:** Approaching `15/20` (lacks external customer/buyer validation required to cross `15/20`).
5. **Next scoring anchor:** `15/20` -> `20/20` (verified demand / procurement & teacher-validated grading sets).
6. **Remaining gap:** Zero verified paying customers, zero signed B2B school LOIs, and no external secondary teachers scoring authentic smartphone Khata datasets yet.
7. **Can gap be resolved through coding?** **No.**
8. **External evidence required?** **Yes (`Category C/D`):** Real school buyer commitments, discovery transcripts, and external teacher-graded smartphone Khata scripts.

---

## Criterion 4 — Relevance & Technical Excellence (`18 / 20`)
1. **Actual evidence:** Honest Class 9–10 flagship curriculum reconciliation (`4` 3D chapters + `1,366` Physics OCR chunks vs upload-supported Grades 1–8/11–12) verified consistently on `/`, `/data`, `/docs`, & `CURRICULUM_COVERAGE_MATRIX.md`; `GEMINI_API_KEY` isolated in Cloudflare Worker (`25/min` rate limits, `11ms` `0.14` off-topic abstention); salted credential hashes, `12h` session TTL expiry, RBAC route guards (`Test #9`), `<13` parental consent, `Delete Account`, Canvas Khata clarity gate, `/admin?tab=docs-cms` drag-and-drop & WYSIWYG section editor synced live to `/docs`, live Two-Browser cross-context Firestore multiplayer (`Test #7`), and `7/7` live WCAG route checks (`0` unlabeled inputs, `0px` mobile overflow).
2. **Evidence location:** `src/lib/firebase-client.ts`, `src/lib/auth-context.tsx`, `cloudflare/worker.js`, `firestore.rules`, `src/components/marketing/HomeView.tsx`, `src/components/congress/DataLineageView.tsx`, `docs/aibc/SECURITY_VERIFICATION.md`, `docs/aibc/GEMINI_PRIVACY_AND_CLOUD_REVIEW.md`.
3. **Verification method:** `npm run test:e2e` (`9/9` PASS), `aibc-live-audit.mjs` (`7/7` WCAG, `3/3` Worker, `3/3` Security), live `getProjectConfig` probe.
4. **Current scoring anchor:** Strong `15+/20` technical implementation.
5. **Next scoring anchor:** `20/20` (authoritative server auth, Zero Data Retention billing tier, and full Rules Emulator/load proof).
6. **Remaining gap:** Firebase Console missing `learnescape.web.app` authorized domain & Google/Email IdPs (`localStorage` admin demo remains non-authoritative), Gemini currently runs Free Tier pending Paid Tier ZDR billing upgrade, and formal Firestore rules unit test suite / `k6` concurrency test were not executed.
7. **Can gap be resolved through coding?** **Partially** (client OAuth SDK & security UI are ready; Console OAuth toggles & Billing ZDR require owner authorization; rules emulator could be added if Firebase Emulator Java runtime is configured).
8. **External evidence required?** **Yes (`Category B`):** Owner Firebase Console & Google Cloud Billing/DPA authorization.

---

## Criterion 5 — Presentation & Demonstration (`16 / 20`)
1. **Actual evidence:** Zero-login interactive `/demo` (`728ms`), 1-click `/demo-user`, 27-section `/docs` (with uniform Team contact emails + Drag-and-Drop/WYSIWYG CMS), reconciled zero-contradiction `/` & `/admin`, `FINAL_VIDEO_SHOTLIST.md` mapped cleanly to the exact 8-segment `00–180s` cadence covering all authentic live workflows + fallback plans, updated `4,606`-char YouTube description, and `/llms.txt`.
2. **Evidence location:** `/demo`, `/docs`, `/llms.txt`, `docs/aibc/FINAL_VIDEO_SHOTLIST.md`, `README.md`.
3. **Verification method:** `npm run test:e2e` Tests `#4, #5, #8, #9`, live HTTP `200` checks across all judge routes.
4. **Current scoring anchor:** Above `15/20` (authentic product steps + honest limitations + business case in 180s).
5. **Next scoring anchor:** `20/20` (exceptional timestamp-verifiable video matching latest product visuals).
6. **Remaining gap:** Locked preliminary Nov 20 YouTube video (`WW6KBmRjCm4`) visuals do not show Dec 24–25 3D Science Lab, PDF-to-3D, or Khata preprocessing improvements, and its description still contains the 1-line placeholder `[Match exact seconds to your video cuts]` until edited in YouTube Studio.
7. **Can gap be resolved through coding?** **No.**
8. **External evidence required?** **Yes (`Category B`):** Owner re-recording and authorized replacement of the submission video.
