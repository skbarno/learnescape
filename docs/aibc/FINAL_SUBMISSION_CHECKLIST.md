# Final Pre-Submission & Post-Congress Blocker Checklist (`docs/aibc/FINAL_SUBMISSION_CHECKLIST.md`)

**Updated:** 2026-12-25 (Sprint Verified `9/9` E2E, `25/25` Khata Symbolic, `12/12` Live Worker Vision, `7/7` WCAG)

---

## Verified & Synchronized Submission Assets
- [x] **Live Production Site (`https://learnescape.web.app/`)**: Contradiction-free coverage copy (`4` Flagship 3D Ch. + `1,366` Physics RAG + transparent custom uploads), Canvas Khata preprocessing gate & confidence escalation, Delayed Retention + Audit JSON export, and `0` unlabeled inputs across all `7` audited live routes.
- [x] **GitHub Repository (`https://github.com/skbarno/learnescape`, `main`)**: Contains all scripts (`eval-comparative.mjs`, `benchmark-khata-vision.mjs`, `run-aibc-suite.mjs`), fixtures (`khata_01..25.png`), Mermaid `README.md`, and complete `/docs/aibc/*` dossier.
- [x] **Full Verification Gates Passed (`0` Skipped Tests):**
  - [x] `npm run test:e2e`: **`9 / 9` PASS** (`35.5s`, including live Worker `#4`, Two-Browser Firestore `#7`, RBAC/12h Expiry `#9`)
  - [x] `npm run test:aibc`: **`15 / 15` PASS**
  - [x] `npm run test:math`: **`11` formulas + `3` sanitizers PASS**
  - [x] `npm run eval` & `npm run eval:comparative`: **`100%` parity (`19/19`)** & **3-way comparative report generated**
  - [x] `node scripts/benchmark-khata-vision.mjs --worker`: **`25/25` symbolic (`100%` Acc) + `12/12` live Worker Vision (`83.3%` raw prose / `100%` hybrid `mathjs`, `1,528ms` avg)**
  - [x] Live Audit (`aibc-live-audit.mjs`): Worker **`3/3`**, WCAG/Mobile **`7/7`**, Security **`3/3`**, Console Errors **`0`**

---

## Explicit Blockers Outside Code Scope (Do Not Conceal)

1. **Firebase Owner Authorization (`Category B`):** Add `learnescape.web.app` to `authorizedDomains` and enable Google & Email/Password sign-in providers in Firebase Console (`learnscape-4c2c1`) to replace client demo fallback auth with server-verified tokens.
2. **AI Provider Privacy & Billing Authorization (`Category B`):** Link Paid Cloud Billing / Vertex AI Zero Data Retention (ZDR) + DPA to the Worker's Gemini API project before processing real student uploads in schools.
3. **New 180-Second Presentation Video Recording (`Category B`):** Record fresh footage following [FINAL_VIDEO_SHOTLIST.md](FINAL_VIDEO_SHOTLIST.md) (`00–180s` cadence) and replace `WW6KBmRjCm4` only with explicit owner approval & competition submission window availability.
4. **Real Student Pilot (`Category C & D`):** Execute consented Pre -> Intervention -> Post -> Delayed Retention pilot (`N >= 30` anonymized students) using [ETHICAL_PILOT_PROTOCOL.md](ETHICAL_PILOT_PROTOCOL.md).
5. **External Teacher Assessment (`Category C & D`):** Double-grade `100+` real student smartphone Khata photos with independent Physics/Math teachers to validate true field precision & recall.
6. **Customer Discovery & Institutional Commitments (`Category C & D`):** Interview school principals & coaching directors ([CUSTOMER_DISCOVERY_AND_PILOT_FRAMEWORK.md](CUSTOMER_DISCOVERY_AND_PILOT_FRAMEWORK.md)) and obtain real pilot LOIs / conversion data.
