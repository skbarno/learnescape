# Final Test Execution Report (`docs/aibc/VALIDATION_REPORT.md`)

**Execution Timestamp:** 2026-12-25 (All checks executed AFTER final TypeScript, UI, and Firebase Auth edits)

| Test Suite | Command / Target | Items Tested | Observed Result | Pass/Fail |
|---|---|---|---|---|
| **TypeScript Static Check** | `npx tsc --noEmit` | Full `src/` & `scripts/` | Exit `0` | **PASS** |
| **Runtime AIBC Pedagogy, RAG & Security Suite** | `npm run test:aibc` | 15 runtime checks | **`15 / 15` PASS** | **PASS** |
| **KaTeX & Sanitizer Regression** | `npm run test:math` | 11 formulas + 3 sanitizers | **`11` formulas + `3` sanitizers PASS** | **PASS** |
| **Bilingual Curated Bank Parity** | `npm run eval` | 19 items + 9 agents | **`100%` EN/BN parity** | **PASS** |
| **25-Plate Khata Deterministic Benchmark** | `node scripts/benchmark-khata-vision.mjs` | `khata_01..25` | **`25 / 25` (`100%`)** | **PASS** |
| **12-Plate Live Worker Multimodal Vision Test** | `node scripts/benchmark-khata-vision.mjs --worker` | Live `/vision-grade` (`gemini-flash-lite-latest`) | **`12 / 12` (`100%`) verdict match**, `0` HTTP errors, `3,627ms` avg | **PASS** |
| **Production Static Build** | `npm run build` | 43 Next.js App Router pages | Exit `0` (`43/43` exported) | **PASS** |
| **Playwright E2E Local Regression** | `npm run test:e2e -- --grep-invert "7. Two-browser"` | Desktop + `390px` + 3D Lab + RAG + `/docs` | **`7 / 7` PASS (`18.5s`)** | **PASS** |
| **Live Production Audit (API + WCAG + Security)** | `aibc-live-audit.mjs` on `https://learnescape.web.app/` | `3` Worker APIs + `7` live routes + `3` auth/security runtime tests | Worker **`3/3`**, Routes **`7/7`** (`0` unlabeled inputs, `0px` overflow), Security **`3/3`** (`0` console errors) | **PASS** |

*Note on Exclusions:* Playwright Test `7` (`Two-browser cross-context Firestore room`) is excluded from the offline `--grep-invert` command; `firestore.rules` capability-bearer rules were verified statically.
