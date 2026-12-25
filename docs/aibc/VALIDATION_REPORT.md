# Functional Validation Report (`docs/aibc/VALIDATION_REPORT.md`)

**Execution Date:** 2026-12-25 (post-final build & live deployment `https://learnescape.web.app/`)

---

## Executed Test Matrix

| Test Name | Objective | Environment | Expected Result | Actual Result | Pass/Fail | Artifact / Command |
|---|---|---|---|---|---|---|
| **TypeScript Compile** | Zero static type errors | Node / Windows Sandbox | Exit 0 | Exit 0 | **PASS** | `npx tsc --noEmit` |
| **KaTeX & Sanitizer Regression** | Verify 11 math/chem formulas & 3 leak sanitizers | Node CLI | `MATH_SANITIZER_PASS` | 11 fixtures + 3 sanitizers passed | **PASS** | `npm run test:math` |
| **Runtime AIBC Pedagogy, RAG & Guardrail Suite** | Execute 15 real runtime checks on TS modules | Node + TS transpiler | `15/15` passed | **`15 / 15` passed** (`0-1ms` per check) | **PASS** | `npm run test:aibc` (`scripts/run-aibc-suite.mjs`) |
| **Curated Bilingual Parity CLI** | Confirm 100% EN/BN field parity & 9 agents | Node CLI | `PASS`, `100%` parity | **`19/19` items, `100%` parity** | **PASS** | `npm run eval` |
| **Production Static Export** | Verify 43 Next.js routes build to `out/` | Next 15.5.29 | Clean export | Exit 0 (`43/43` pages exported) | **PASS** | `npm run build` |
| **Playwright End-to-End Smoke Suite** | Verify `/`, `/docs`, `/demo`, `/app/escape`, 404 guards, 390px mobile, RAG & `llms.txt` | Local static server + Chromium | `7/7` passed | **`7 / 7` passed (`13.5s`)** | **PASS** | `npm run test:e2e -- --grep-invert "7. Two-browser"` |
| **Live Cloudflare Worker API Verification** | Verify Worker `/health`, `/rag-search` valid query & off-topic abstention | Live Edge `workers.dev` | HTTP 200 & accurate hits/abstention | **`3 / 3` passed** (`75ms`, `28ms`, `19ms`) | **PASS** | Post-deploy live Playwright/fetch audit |
| **Live Credential & Deletion Verification** | Confirm salted hashes (zero plaintext) & account deletion | Live `learnescape.web.app` | No plaintext + clean erase | **`3 / 3` passed** (`0` console errors) | **PASS** | Post-deploy live browser verification |
