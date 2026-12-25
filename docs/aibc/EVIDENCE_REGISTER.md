# Traceable Evidence Register (`docs/aibc/EVIDENCE_REGISTER.md`)

**Date:** 2026-12-25

| Claim / Artifact | Verification Classification | Reproducible Evidence Link |
|---|---|---|
| Production hosting (`https://learnescape.web.app/`, `43` static routes) synchronized with GitHub `main` | **Verified in production** | Live HTTP 200 checks + GitHub `origin/main` |
| Cloudflare Worker `/health` (`63ms`), `/rag-search` Physics (`668ms`, `Ch. 3 p. 76`, `0.4495`), & off-topic `0.14` abstention (`25ms`) | **Verified in production** | Live `fetch()` measurements (`VALIDATION_REPORT.md`) |
| 25-plate STEM Khata symbolic verification (`25/25`) & 12-plate live Worker `/vision-grade` (`12/12`, `3,627ms` avg) | **Verified through automated testing** | `scripts/benchmark-khata-vision.mjs`, `docs/VISION-BENCHMARK.md` |
| Contextual reading-time/accessibility latency bounds, Spaced Review Queue, PII/NID/injection blocks, Bijoy `12`-marker detector, Docs CMS schedule | **Verified through automated testing** | `npm run test:aibc` (`15/15` PASS) |
| Salted credential digests (`passwordHash` + `salt`), `Delete Account`, `0` unlabeled inputs across `7/7` live routes | **Verified in production** | Live Playwright verification (`aibc-live-audit.mjs`) |
| Firebase Auth SDK hooks (`signInWithPopup` Google + `deleteUser`) ready in client bundle | **Verified in development (Console provider pending)** | `src/lib/firebase-client.ts`, `auth-context.tsx`, live `getProjectConfig` check |
| NCTB 366-page Physics OCR (`1,366` chunks, `29/30` = `96.7%` hit rate) | **Supported by documented external evidence** | `docs/RAG-REPORT.md` |
| Simulated cohort (`30` learners, `+0.639` normalized gain delta vs fixed Bloom 3) | **Simulation only** | `evaluation-harness.ts` (`isSimulation: true`) |
| Modeled B2C/B2B pricing, FDE-G7 `$100.1M` ARR scale scenario & `$0` adaptive token architecture | **Planned / Modeled assumption** | `docs/aibc/UNIT_ECONOMICS.md`, `CUSTOMER_DISCOVERY_AND_PILOT_FRAMEWORK.md` |
| Real pupil Pre/Post pilot (`N > 0`), paid school contracts, Paid Tier ZDR billing, re-recorded 180s YouTube visuals | **Pending independent verification (Category B/C/D)** | Detailed blocker classification in `FINAL_AIBC_READINESS_REPORT.md` |
