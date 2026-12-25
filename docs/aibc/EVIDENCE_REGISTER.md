# Traceable Evidence Register (`docs/aibc/EVIDENCE_REGISTER.md`)

**Date:** 2026-12-25 (Sprint Verified Run)

| Claim / Capability | Verification Classification | Reproducible Proof / Outcome |
|---|---|---|
| Production hosting (`https://learnescape.web.app/`, `43` static routes) synchronized with GitHub `main` | **Verified in production** | Live HTTP `200` checks across `/`, `/docs`, `/llms.txt` (`0` console errors) |
| Two-Browser cross-context Firestore live multiplayer room & invite sync (`@tanvir_09` & `@sadia_peer`) | **Verified through automated testing** | `npm run test:e2e` Test `#7` **PASS** (`8.0s`, `LIVE SYNC`) |
| Live Worker PDF/Prompt-to-3D 5-station custom escape generation (`/app/my-games`) | **Verified through automated testing** | `npm run test:e2e` Test `#4` **PASS** (`9.8s`) |
| Guest 3D Science Lab walkthrough (`phy-c9-ch01`), 4-part CQ, variant retry, RAG routes, `/docs` SVG & `390px` mobile | **Verified through automated testing** | `npm run test:e2e` full suite **`8 / 8` PASS (`31.1s`)** |
| Cloudflare Worker `/health` (`43ms`), `/rag-search` Physics (`16ms`, `Ch. 3 p. 76`, `0.4495`) & `0.14` abstention (`15ms`, `hits=0`) | **Verified in production** | Live `fetch()` checks (`aibc-live-audit.mjs`, **`3 / 3` PASS**) |
| 25-plate STEM Khata symbolic verification (`khata_01..25`) & 12-plate live Worker `/vision-grade` | **Verified through automated testing & production API** | `scripts/benchmark-khata-vision.mjs` (**`25 / 25`** deterministic + **`12 / 12`** live Worker) |
| Contextual reading-time/accessibility latency, Spaced Review Queue, PII/NID/injection blocks, Bijoy `12`-marker detector, Docs CMS windows | **Verified through automated testing** | `npm run test:aibc` (**`15 / 15` PASS**), `npm run test:math` (`11+3`), `npm run eval` (`19/19`, `100%` parity) |
| WCAG semantics (`1` H1, `<main>`, `0` alt gaps, `0` unlabeled inputs) & salted credential hash / account erase (`/signup`, `/security`) | **Verified in production** | Live Playwright audit (**`7 / 7` routes**, **`3 / 3` security tests PASS**) |
| NCTB 366-page Physics OCR (`1,366` chunks, `29/30` = `96.7%` hit rate) | **Supported by documented external evidence** | `docs/RAG-REPORT.md` |
| Simulated 30-learner cohort (`+0.639` normalized gain delta over fixed Bloom 3) | **Simulation only** | `evaluation-harness.ts` (`isSimulation: true`) |
| B2C/B2B modeled pricing, FDE-G7 `$100.1M` ARR scenario, Firebase Console OAuth/ZDR upgrades | **Planned / Modeled / Pending Authorization** | `UNIT_ECONOMICS.md`, `GEMINI_PRIVACY_AND_CLOUD_REVIEW.md`, `FINAL_SUBMISSION_CHECKLIST.md` |
| Empirical student Pre/Post gains (`N >= 30`), teacher-graded smartphone Khata photos, signed B2B LOIs | **Pending independent real-world evidence** | Infrastructure & protocols ready (`N = 0` to date) |
