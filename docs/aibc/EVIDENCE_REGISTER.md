# Traceable Evidence Register (`docs/aibc/EVIDENCE_REGISTER.md`)

**Date:** 2026-12-25 | **Rule:** Every claim classified strictly by observed verification basis.

| Claim / Capability | Classification | Reproducible Verification Method |
|---|---|---|
| Production build & 43 static routes on `learnescape.web.app` | **Verified in production** | `npm run build` (Exit 0) -> `firebase deploy --only hosting` -> Live HTTP `200` checks across 7 routes |
| Cloudflare Worker `/health`, `/rag-search` (`28ms` citation & `19ms` `0.14` abstention) | **Verified in production** | Live `fetch()` checks against `https://learnescape-gemini-proxy.nexmentglobal.workers.dev` |
| Salted credential digest (zero plaintext passwords) & account deletion (`/signup` -> `/security`) | **Verified in production** | Live Playwright signup & `Delete Account` inspection on `https://learnescape.web.app` |
| Accessible semantic HTML, `alt` tags, `100%` labeled inputs & `0px` `390px` mobile overflow | **Verified in production** | Post-edit live Playwright audit across 7 routes (`unlabeledInputs: 0`, `imgsWithoutAlt: 0`) |
| 4-Quadrant Bloom x Latency, Contextual reading bounds, Spaced Review Queue, PII/NID/Injection blocking, Bijoy detector, Docs CMS schedule | **Verified through automated testing** | `npm run test:aibc` (`15/15` runtime checks) & `npm run test:math` (`11/11`) & `npm run eval` (`100%` EN/BN parity) |
| Guest 3D Science Lab walkthrough (`phy-c9-ch01`), 4-part CQ & `/docs` SVG/search/`llms.txt` | **Verified through automated testing** | `npm run test:e2e -- --grep-invert "7. Two-browser"` (`7/7` pass in `13.5s`) |
| NCTB 366-page Physics full-book RAG index (`1,366` chunks, `29/30` = `96.7%` hit rate) | **Supported by documented external evidence** | Inspected `docs/RAG-REPORT.md` & live Worker `/rag-search` hitting `Ch. 3 p. 76` |
| +0.639 normalized gain improvement over fixed-difficulty baseline (30 learners) | **Simulation only** | Deterministic PRNG cohort benchmark (`evaluation-harness.ts`, `isSimulation: true`) |
| 5 TypeScript MCP server tool packages (`mcp/*`, 22 tools) | **Verified in development** | Inspected packages & contracts (`mcp/README.md`) |
| Modeled B2C/B2B pricing & FDE-G7 `$100.1M` ARR scale capacity (`>80%` gross margin) | **Planned / Modeled assumption** | `docs/aibc/UNIT_ECONOMICS.md` & `/docs#business-model` (explicitly pre-revenue) |
| Real multi-school cohort learning gains & institutional procurement | **Pending independent verification** | Cohort join-code & CSV infrastructure ready (`N=0` empirical schools to date) |
