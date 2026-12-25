# Final Pre-Submission & Post-Congress Blocker Checklist (`docs/aibc/FINAL_SUBMISSION_CHECKLIST.md`)

**Generated:** 2026-12-25 | **Sprint Status:** Code, tests, live site & GitHub synced. Checklist clearly separates completed technical items from external blockers.

---

## Completed Technical & Submission Readiness (Verified Live)
- [x] **Public Live App (`https://learnescape.web.app/`)**: Serving all `43` static routes (`HTTP 200`, `0` console errors, `0px` mobile overflow at `390px`).
- [x] **Cloudflare Edge Worker (`https://learnescape-gemini-proxy.nexmentglobal.workers.dev`)**: `GEMINI_API_KEY` isolated at edge (`GET /health` `43ms`, `POST /rag-search` Physics `16ms` & off-topic `0.14` abstention `15ms`, `POST /vision-grade` `12/12` `200 OK`).
- [x] **GitHub Repository (`https://github.com/skbarno/learnescape`)**: Pushed to `main` with full Mermaid README, 17 `/docs/aibc/*` evidence reports, and all scripts/tests.
- [x] **All Automated Verification Gates Passing Post-Edit:**
  - [x] `npm run test:e2e`: **`8 / 8` PASS** (including live Two-Browser Cross-Context Firestore Multiplayer `#7` and live Worker PDF-to-3D `#4`)
  - [x] `npm run test:aibc`: **`15 / 15` PASS**
  - [x] `npm run test:math`: **`11` formulas + `3` sanitizers PASS**
  - [x] `npm run eval`: **`19 / 19` (`100%` EN/BN parity)** across all `9` agents
  - [x] `scripts/benchmark-khata-vision.mjs`: **`25 / 25` deterministic + `12 / 12` live Worker Vision**
  - [x] WCAG Accessibility & Live Security Audit: **`7 / 7` routes (`0` unlabeled inputs)** & **`3 / 3` security tests PASS**

---

## Remaining Blockers Requiring Authorization or External Evidence (DO NOT FABRICATE)

- [ ] **1. Firebase Console Owner Authorization (`Category B`):**
  - Open *Firebase Console (`learnscape-4c2c1`) -> Authentication -> Settings -> Authorized domains* and add **`learnescape.web.app`**.
  - Enable **Google** and **Email/Password** providers under *Sign-in method* so live OAuth popups replace local demo fallback sessions.
- [ ] **2. AI Provider Privacy & Billing Authorization (`Category B`):**
  - Link an active **Google Cloud Billing** account (Paid Tier or Vertex AI with signed DPA / Zero Data Retention) to the Worker's Gemini project prior to sending real minors' uploads in schools.
- [ ] **3. New 180-Second Presentation Video Recording (`Category B / C`):**
  - Record updated `180s` video following [`VIDEO_SHOTLIST.md`](VIDEO_SHOTLIST.md) (showing Science Lab 3D + PDF-to-3D + Khata + `/docs`) and replace `WW6KBmRjCm4` only with owner approval & platform permission. *(Video description already updated & saved cleanly at `4,606` chars).*
- [ ] **4. Real Student Pre/Post Pilot Study (`Category C & D`):**
  - Obtain guardian/principal written consent (`ETHICAL_PILOT_PROTOCOL.md`) and run `N >= 30` anonymized students through Pre Form A -> Escape Labs -> Post Form B using cohort join codes & CSV export.
- [ ] **5. External Teacher Evaluation & Authentic Khata Photos (`Category C & D`):**
  - Collect `100+` real student smartphone Khata photos and measure double-graded agreement with independent secondary Physics/Math teachers.
- [ ] **6. Customer Discovery & Institutional Commitments (`Category C & D`):**
  - Conduct principal/coaching interviews (`CUSTOMER_DISCOVERY_AND_PILOT_FRAMEWORK.md`) and secure signed pilot LOIs / verified conversion & retention data.
