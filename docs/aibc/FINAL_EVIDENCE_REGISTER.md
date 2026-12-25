# Final Evidence Register & QA Test Matrix (`docs/aibc/FINAL_EVIDENCE_REGISTER.md`)

**Date:** 2026-12-25 | **Rule:** Every QA domain classified explicitly as **`PASS`**, **`FAIL`**, **`BLOCKED`**, or **`NOT TESTED`** using actual post-edit execution outputs.

---

## 1. Comprehensive QA Execution Table

| Category | Test / Verification Target | Observed Output | Status | Classification |
|---|---|---|---|---|
| **TypeScript Compile** | `npx tsc --noEmit` | Exit `0`, `0` errors across `src/` & `scripts/` | **PASS** | Verified automated |
| **Production Build** | `npm run build` (`46` routes) | Exit `0`, exported static `out/` including `/pilot-evidence`, `/pilot-evidence/report`, `/teacher-validation` | **PASS** | Verified in dev/prod |
| **Runtime AIBC Unit & AI Eval** | `npm run test:aibc` (`scripts/run-aibc-suite.mjs`) | **`19 / 19` PASS** (4-quadrant, contextual latency, spaced review, RAG `0.14` abstention, PII/NID/injection, gain `g`, parity, Bijoy, Docs CMS, Pilot `40`-user baseline, 10-event telemetry, Teacher Validation rubric & immutability) | **PASS** | Verified automated |
| **Math & Leak Sanitizer** | `npm run test:math` (`scripts/test-math-sanitizer.mjs`) | **`11` formulas + `3` sanitizer fixtures PASS** | **PASS** | Verified automated |
| **Bilingual Curriculum Parity** | `npm run eval` (`19` items, `9` agents) | **`100%` EN/BN parity (`19/19`)** | **PASS** | Verified automated |
| **3-Way Comparative Evaluation** | `npm run eval:comparative` (`scripts/eval-comparative.mjs`) | **Workflow C `89%` correctness / `$0.002` session vs B `58%` / `$0.012` vs A `53%`** | **PASS** *(Simulation)* | Simulation only |
| **Khata Symbolic Benchmark** | `node scripts/benchmark-khata-vision.mjs` (`khata_01..25`) | **`25 / 25` (`100%` Acc, `100%` Prec, `100%` Recall, `0%` FAR/FRR)** | **PASS** *(Synthetic)* | Synthetic plate test |
| **Live Worker Khata Vision Eval** | `node scripts/benchmark-khata-vision.mjs --worker` (`12` probes) | **`12/12` `200 OK` (`2,786ms` avg)**: `TP:5 FP:0 TN:7 FN:0` (**`100%` Acc, `100%` Precision, `100%` Recall, `0%` FAR, `0%` FRR**, `0` unparsed) | **PASS** *(Synthetic images)* | Production Worker verified |
| **Full Playwright E2E + Auth + Firestore** | `npm run test:e2e` (Tests `1–11`, zero skips!) | **`11 / 11` PASS (`1.1m`)** including live PDF-to-3D (`#4`), live Two-Browser Firestore (`#7`), Docs CMS (`#8`), RBAC/12h (`#9`), Pilot Evidence/CSV (`#10`), Teacher Validation/Re-val (`#11`) | **PASS** | Verified E2E |
| **Live Domain Worker APIs** | `GET /health`, `POST /rag-search` Physics & off-topic | **`3 / 3` PASS** (`43ms`, `17ms` Ch.3 `0.4495`, `11ms` `hits=0`) | **PASS** | Verified in production |
| **Live WCAG Accessibility & Mobile** | Live checks on `/`, `/docs`, `/demo`, `/data`, `/security`, `/signup`, `/presentation`, `/pilot-evidence`, `/pilot-evidence/report`, `/teacher-validation` | **All routes HTTP `200`, `h1=1`, `0` unlabeled inputs, `0px` mobile overflow, `0` console errors** | **PASS** | Verified in production |
| **Live Credential & Purge Security** | `/signup` digest check + `/security` `Delete Account` + `Tab` focus | **`3 / 3` PASS** (`passwordHash` present, zero plaintext, `0` console errors) | **PASS** | Verified in production |
| **Firebase Console Google OAuth (`signInWithPopup`)** | Live `getProjectConfig` + `/login` popup verification on `learnescape-4c2c1` | **`learnescape.web.app` authorized**; `accounts.google.com` OAuth popup launched with `0` errors | **PASS** *(Google OAuth)* | Custom Admin Claims pending |
| **Live Cloud Firestore Security Rules & Teacher Summary** | `6` REST probes across `pilot_events`, `pilot_feedback`, `teacher_reviewers`, `teacher_issues`, `teacher_content_reviews` + live `/teacher-validation` inspection | **`6 / 6` PASS** (`403` on private reads & invalid writes; live public summary shows `8` reviewers, `6/6` app features, `28/29` verified issues) | **PASS** | Verified in production |
| **Gemini Paid Tier Zero Data Retention** | Google Cloud project billing & DPA audit | Currently Free Tier terms (`GEMINI_PRIVACY_AND_CLOUD_REVIEW.md`) | **BLOCKED** | Owner billing action needed |
| **Firebase Firestore Rules Emulator Stress / Load (`k6`)** | Rules emulator suite / synthetic thousands-user load | Static `firestore.rules` reviewed & Test `#7` E2E passed; formal rules unit suite & k6 load unexecuted | **NOT TESTED** | Disclosed honestly |
| **Empirical Classroom Pilot (`N>=30`) & Teacher Khata Grading** | Real student cohort Pre/Post/Delayed Retention & real photos | Protocols & CSV/JSON export deployed; real school count `N = 0` | **NOT TESTED** *(External)* | Requires schools & pupils |
