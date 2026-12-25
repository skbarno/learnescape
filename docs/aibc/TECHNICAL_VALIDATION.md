# Technical Architecture & Curriculum Validation (`docs/aibc/TECHNICAL_VALIDATION.md`)

**Date:** 2026-12-25  
**Target Domain:** `https://learnescape.web.app/` | Edge Proxy: `https://learnescape-gemini-proxy.nexmentglobal.workers.dev`

---

## 1. Curriculum Source Governance & Provenance Tracking

Every curriculum record preserves explicit attribution fields (`subject`, `grade`, `chapter`, `editionYear`, `bookPage`, `source`, `license`, `referenceUrl`):

| Curriculum Corpus | Scope Verified | License & Provenance | Honest Coverage Boundaries |
|---|---|---|---|
| **NCTB Secondary Physics (Bangladesh)** | 2026 Revised Edition (`366` PDF pages, Ch. 1–13 OCR'd into `1,366` passages verified in `docs/RAG-REPORT.md`) | Bangladesh Government public education portal (`nctb.gov.bd`) | Interactive 3D escape modules shipped for flagship Physics & Chemistry chapters; other Class 1–12 subjects display honest availability and route cleanly to student upload -> custom 3D generation |
| **OpenStax Physics & Chemistry** | Kinematics, Work & Energy, Waves/Optics, Atomic Structure, Chemical Bonds, Stoichiometry | **CC BY 4.0** (Rice University) | Full `OpenStax · CC BY 4.0` citations and URLs retained per passage |
| **Student Private Uploads & Prompts** | Arbitrary PDFs, camera photos, or topic prompts (`Max 10MB`) | Private browser-local state + Worker transient inference | Labeled clearly as custom student-uploaded material |

---

## 2. System Reliability & Integration Validation

- **Static Edge Residency:** `43` prerendered Next.js routes deployed on Firebase Hosting (`out/`) with clean URLs (`firebase.json`).
- **Live Edge Proxy Verification (`GET /health`):** Returned HTTP `200` in `75ms` (`llmConfigured: true`, model `gemini-flash-lite-latest`, `rateLimitIpPerMin: 25`, `rateLimitUserPerMin: 15`, `dailyCap: 1200`).
- **Live Vector Retrieval (`POST /rag-search`):** Bengali query `"নিউটনের দ্বিতীয় সূত্র F = ma"` returned `Ch. 3 p. 76` (`score = 0.4495`) in `28ms`; off-topic `"chocolate cake frosting oven recipe"` returned `hits = 0` (`score = 0`) in `19ms`.
- **MCP Integration Boundary:** All `5` Model Context Protocol servers (`mcp/*`, `22` tools) compile as standalone TypeScript MCP packages (`mcp/README.md`) ready for desktop/IDE agent hosts; web runtime uses client TypeScript agents + Cloudflare Worker directly.
