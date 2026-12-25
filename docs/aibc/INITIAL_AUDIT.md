# Phase 0 Baseline Reconnaissance & Initial Audit (`docs/aibc/INITIAL_AUDIT.md`)

**Audit Date:** 2026-12-25  
**Target Release Inspected:** `https://learnescape.web.app/` | Git `main` (`6eb266d`)  
**Framework Target:** AIBC Framework v4.0 — LearnSphere AI, Challenge 3.1: AI Teacher  
**Rule Strictly Enforced:** No feature is assumed functional based solely on UI or docs; every item is classified by inspected code and execution evidence.

---

## 1. Inspected Scope

- **Live Production App:** `https://learnescape.web.app/` (`/`, `/docs`, `/demo`, `/demo-user`, `/demo-admin`, `/data`, `/requirements`, `/architecture`, `/presentation`, `/security`, `/audit`, `/llms.txt`, `/sitemap.xml`)
- **Cloudflare Edge Gateway:** `https://learnescape-gemini-proxy.nexmentglobal.workers.dev` (`GET /health` inspected live: `status: ok`, `llmConfigured: true`, `model: gemini-flash-lite-latest`, `rateLimitIpPerMin: 25`, `rateLimitUserPerMin: 15`, `dailyCap: 1200`)
- **Firebase & Database Rules:** `firebase.json` (static export `out/`), `firestore.rules` (capability-bearer `multiplayer_rooms` & `friend_invites`, deny list/delete, default deny)
- **Application Source (`src/`):** Auth (`auth-context.tsx`), Signup (`SignupView.tsx`), AI Agents (`ai-agents.ts`), RAG (`rag-pipeline.ts`), Evaluation (`evaluation-harness.ts`), Learner Memory (`learner-memory.ts`), Docs CMS (`docs-cms.ts`), Security View (`SecurityView.tsx`), Admin CMS (`AdminWorkspaceView.tsx`)
- **MCP Packages (`mcp/`):** 5 TypeScript MCP servers (22 tools total)

---

## 2. Feature Inventory & Honest Status Classification

| Feature / Subsystem | Classification | Evidence Inspected |
|---|---|---|
| **3D Escape Lab (`phy-c9-ch01`) & 3 Worlds** | **Implemented and verified** | Automated Playwright flow + Three.js engine + 4-part CQ + Vernier caliper (`tests/smoke.spec.ts`) |
| **Custom PDF/Image/Prompt -> 3D Blueprint** | **Implemented and verified** | Cloudflare Worker `/analyze-upload` & `/generate-game` + `CustomStationTaskPanel.tsx` + live test (`custom-games-v1`) |
| **RAG Curriculum Grounding (`0.14` abstention)** | **Implemented and verified** | `rag-pipeline.ts` + `docs/RAG-REPORT.md` (366 pages, 1366 chunks, 29/30 top-3 hit rate reported honestly) + `tests/smoke.spec.ts` |
| **Sathi Bangla Native Voice (`Gemini TTS` + WAV fallback)** | **Implemented and verified** | `voice-guide.ts` + `public/audio/sathi/*.wav` + Worker `/tts` + Playwright audio verification |
| **KaTeX / `mhchem` & Model-Leak Sanitizer** | **Implemented and verified** | `scripts/test-math-sanitizer.mjs` (11 fixtures + 3 sanitization checks pass) |
| **Cloudflare Worker Secret Isolation & Rate Limit** | **Implemented and verified** | Live `/health` returned `llmConfigured: true`; secret grep across `src`, `public`, `docs`, `mcp` confirmed zero `GEMINI_API_KEY` in client bundle |
| **Firestore Cross-Browser Multiplayer Rooms** | **Implemented and verified (capability-bearer)** | `firestore.rules` + Playwright Test 7 spec; anonymous/email auth not bound in Firebase Console (`firestore.rules` lines 8-12) |
| **4-Quadrant Bloom x Latency Engine** | **Implemented, needs enhancement & runtime unit tests** | Fixed `3500ms`/`14000ms` cutoffs ignore reading length/accessibility time; `npm run eval` only checked source regexes, not runtime execution |
| **Auth Signup, Password Storage & Data Deletion** | **Partially implemented (Security Gap Found)** | `auth-context.tsx` stores plaintext `password` in `localStorage`; `SignupView.tsx` omits `isUnder13`/`parentalConsent` persistence & lacks `deleteAccount()` UI |
| **Admin `/docs` Visibility & Scheduling** | **Demo / client-only governance** | Client `localStorage` state (`l2s_docs_cms_v1`) lacks version history log & explicit server-side enforcement warning; `/docs` missing some explicit named Section-9 subheadings (Executive Summary, GTM, Analytics, Vision) |
| **Real Multi-School Cohort Learning Gains** | **Infrastructure ready / Pending real pilot** | Form A/B & CSV Cohort tracking built (`learner-memory.ts`), zero real student cohort data yet (simulated 30-learner benchmark isolated) |
| **5 MCP Servers (`mcp/*`)** | **Built code, offline / CLI-only integration** | 22 TypeScript tool definitions in `mcp/` (not wired to runtime web API calls; meant for MCP host / CLI tools) |
| **2:14 YouTube Pitch Video (`WW6KBmRjCm4`)** | **External artifact / Needs owner alignment check** | Locked Nov 20 recording updated with complete metadata description (`4,606` chars); video visuals predate latest lab/docs updates and require re-recording by owner if desired |

---

## 3. Confirmed Technical, Security & Pedagogical Weaknesses to Remediate Now

1. **CRITICAL-SEC-1 (Plaintext Credential Storage & Missing Account Deletion):**
   - `src/lib/auth-context.tsx` writes `{ password, profile }` directly into `localStorage["l2s_registered_accounts"]`.
   - Fix: Hash local credentials with salted SHA-256 (`passwordHash` + random salt, rejecting plaintext storage on new signups and migrating any legacy local entry on login), persist `isUnder13` & `parentalConsentAccepted` from `SignupView.tsx`, and add a full **`deleteAccount()` + data purge** flow.
2. **HIGH-SEC-2 (Client Guardrail Completeness & Honest Admin Boundary Disclosure):**
   - `runGuardrailAgent` in `src/lib/ai-agents.ts` does not mirror Cloudflare Worker's 10/13/17-digit BD NID redaction or strict `<13` PII stripping.
   - `/admin` and `/docs` CMS operate on client-side browser storage (`localStorage`); UI & `/security` must explicitly disclose that client-side admin routes protect demo previews while true secrets live exclusively in Cloudflare Worker secrets + `firestore.rules`.
3. **HIGH-PED-1 (Fixed Latency Cutoffs Ignore Reading Load, Complexity & Accessibility):**
   - `DifficultyControllerAgent` applies fixed `3,500ms` / `14,000ms` thresholds regardless of prompt length, Bloom difficulty, or extended-time accessibility accommodations, and lacks a **Spaced Repetition / Retrieval Practice (`getDueReviewTopics`)** queue.
4. **HIGH-QA-1 (Static Regex Eval Instead of Real Executed Tests):**
   - `scripts/run-eval.mjs` checked file strings instead of executing runtime assertions across adaptive transitions, RAG similarity `0.14` abstention, PII/injection defense, normalized gain math, Bijoy detection, live Worker APIs, and WCAG 2.2 AA accessibility.
5. **MEDIUM-DOCS-1 (`/docs` Completeness & Version History):**
   - Add explicit named sections for all 27 topics (`Executive Summary`, `Unique Advantage`, `Go-To-Market`, `Vision`, `Analytics`, `Contributors`, `Changelog`) plus Admin CMS `Version History` audit log, and create the complete `/docs/aibc/*` evidence suite.

---

## 4. Baseline Estimate Before Remediation

Before remediation, confirmed gaps in credential hygiene (`localStorage` plaintext), runtime adaptive contextualization/testing, `/docs` 27-topic coverage, and missing AIBC reproducibility/accessibility/security audit reports would hold scores near:
- Impact: ~12/20 | Creativity: ~14/20 | Validity & Commercial: ~11/20 | Relevance & Tech Excellence: ~12/20 | Presentation: ~14/20 (**~63/100 baseline**).

Executing Phases 2 through 10 resolves every technically addressable codebase, test, documentation, and verification gap cleanly and honestly.
