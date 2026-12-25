# Learnescape AI Teacher: Finals Readiness Audit & Plan (`docs/AUDIT-UX.md`)

**Branch:** `feat/ai-teacher-finals` (branched from committed baseline on `feat/ux-production-polish`)  
**Target Event:** International AI Builders Congress 2026 Finals (26 Dec 2026) - LearnSphere AI / AI Teacher  
**Code Freeze Target:** Evening of 25 Dec 2026  
**Baseline Browser Verification:** Headless Chromium Playwright check passed (`8/8` smoke tests, `0px` horizontal overflow at `1440x900` and `360x800`, built static export `out/`).

---

## 1. Executive Summary of Gaps Against the AI Teacher Finals Spec

While the UI layout, responsive shell, and route guards from the previous UX overhaul are solid, inspecting the actual code against Sections 0 to 11 reveals critical architectural, AI-native, and honesty gaps that must be resolved before Finals:

1. **Simulated & Client-Only AI Endpoints (`Section 0, 3, 7`):**
   - `Test-Path functions` and `Test-Path src/app/api` are both `False`. Zero server functions exist for model calls, rate limiting, or response caching.
   - `Chamber4KhataVision.tsx` labels itself `"Gemini Vision 2.0 Engine"` while running a client `setTimeout` stub.
   - `BloomAdaptiveTutor.tsx` picks from `6` static hardcoded chunks by Bloom integer equality (`c.bloomLevel === targetBloom`), without chunk ingestion, vector embeddings, re-ranking, prerequisite traversal, or `"no relevant passage found"` abstention.
2. **Incomplete Profiling & Adaptive Policy (`Section 3 P0.1 - P0.2`):**
   - No short adaptive diagnostic exists to populate a learner profile (`grade`, `language`, `per-topic mastery`, `per-topic Bloom level`, `avg response latency`, `accuracy trend`, `misconception tags`).
   - `computeNextBloomLevel()` in `src/lib/ai-teacher-engine.ts` only checks 3 states (`!correct -> down`, `latency > 14000 -> hold`, `else -> up`), missing the explicit 4-state policy (**fast + wrong = probable slip/guess -> stay at same level with targeted hint**).
   - Questions do not display `"Why this question?"` reasoning or a live **9-Agent Execution Trace Panel**.
3. **Flawed Score Improvement Measurement & Missing Baseline Harness (`Section 6`):**
   - `BloomAdaptiveTutor.tsx` reuses the exact same 3 questions (`RAG_CURRICULUM_BANK[0..2]`) for both Pre-Test and Post-Test instead of equivalent parallel forms.
   - Missing normalized gain metric $g = \frac{\text{post} - \text{pre}}{100 - \text{pre}}$, time-on-task, hint usage tracking, sample size $N$, `"not enough data yet"` empty state, real cohort join code + CSV pilot export, and a separated **Simulated Learner Evaluation Harness** comparing adaptive vs fixed-difficulty baselines.
4. **Honesty & Data Labeling Issues (`Section 0, 8, 9`):**
   - Seeded profiles (`DEMO_STUDENT`, `LEADERBOARD_CLASS_10`, `TEACHER_BATCHES` scores like `95%`/`98%`/`100%`) are not clearly marked `"Synthetic demo data"`.
   - Learner memory (semantic + episodic) cannot yet be inspected, exported, or deleted by the student (`/security` + student profile data controls).
   - No measured Bangla vs English parity bias audit script/report exists yet.
   - Judge routes (`/architecture`, `/data`, `/security`, `/presentation`, `/pitchdeck`, `/audit`) currently redirect back into `/docs?section=...` rather than serving rich standalone evidence pages, and `/requirements` does not exist yet.
5. **Scope Bloat Violating Section 3 & Section 11:**
   - Unfinished multiplayer lobby (`/app/multiplayer`), character coin shop (`/app/armory` purchases & `/app/inventory`), standalone leaderboard (`/app/leaderboard`), roadmap/extra generic student pages (`/app/practice`, `/app/progress`, `/games`), and generic batch/homework/announcement management in `/teacher` (`Create Batch`, `Assign Mission`, student dashboard `Teacher announcements`) distract from the single winning AI Teacher loop.
   - `ArenaGame3D` (`/app/escape/[id]`) still uses static `curriculum-data.ts` questions instead of pulling live questions from the adaptive RAG engine.

---

## 2. Complete Codebase Audit: `KEEP` / `MERGE` / `REMOVE` Classification (`Section 11`)

Test rule: *Does it directly serve profiling, adaptive difficulty, grounded curriculum RAG, measurable score improvement, P1/P2 AI Teacher modes, judge evidence, or security/sovereignty?*

### A. App Routes (`src/app/*`)

| Current Route | Classification | Target / Action | Rationale |
|---|---|---|---|
| `/` | **KEEP & UPGRADE** | `/` (Home) | Nexira-polished landing page with 3D hero, 3-step AI Teacher loop, live adaptive preview, real metrics only, for-teachers, FAQ. |
| `/login`, `/signup`, `/forgot-password` | **KEEP** | `/login`, `/signup`, `/forgot-password` | Clean role-separated authentication. (`onboarding` merges into concise first-run diagnostic inside `/app` or keeps thin 3-step setup). |
| `/onboarding` | **MERGE** | `/onboarding` / Diagnostic | Keep concise language + grade setup, feeding directly into P0 Diagnostic Profiler. |
| `/how-it-works` | **KEEP & FOCUS** | `/how-it-works` | Focus strictly on Profiling -> Adaptive Policy -> Curriculum RAG -> Pre/Post Normalized Gain. |
| `/for-teachers` | **KEEP & FOCUS** | `/for-teachers` | Focus strictly on Intervention Insights, UCI at-risk prediction, teacher override, and cohort CSV pilot export. |
| `/docs` | **KEEP** | `/docs` | Clean developer/user technical reference. |
| `/privacy`, `/terms` | **KEEP** | `/privacy`, `/terms` | Legal privacy, minor consent notice, terms linked from footer & `/security`. |
| `/games` | **REMOVE** | Remove route & public nav link | Unnecessary catalog page; 3D single-player arena is only an engagement layer inside `/app`. |
| `/app` | **KEEP & REFACTOR** | `/app` (Student AI Teacher Hub) | Houses Adaptive Diagnostic, 4-quadrant Adaptive Tutor, RAG Q&A with citations, Pre/Post Impact card, Memory Inspector, P1/P2 modes, and 1-click Single-Player 3D Arena round. |
| `/app/tutor` | **MERGE** | Merge or alias smoothly with `/app` | Consolidate all AI Teacher modes so `/app` + `/app/tutor` share zero confusion. |
| `/app/arena` | **MERGE** | Merge into `/app` engagement launcher | Single-player 3D hero round launches directly from `/app` with adaptive questions. |
| `/app/escape/[id]` | **KEEP & REWIRE** | `/app/escape/[id]` | Keep 3D Three.js character/arena intact (`MixamoCharacterLoader` + `ArenaGame3D`); pull its questions dynamically from the adaptive RAG engine & disable multiplayer toggles. |
| `/app/multiplayer` | **REMOVE** | Remove route & nav entry | Unfinished multiplayer explicitly slated for removal (Section 3 & 11). |
| `/app/armory` | **MERGE -> REMOVE SHOP** | Keep hero selector on `/app` or character picker without coin shop | Remove coin shop purchase UX (Section 3: keep hero character; hide shop UI). |
| `/app/inventory` | **REMOVE** | Remove route & nav entry | Shop/inventory bloat outside AI Teacher scope. |
| `/app/leaderboard` | **REMOVE** | Remove route & nav entry | Social gaming rank bloat removed to focus on mastery gain (`g`). |
| `/app/practice`, `/app/progress` | **MERGE** | Consolidated inside `/app` tabs (Adaptive Practice & Impact) | Fewer fragmented tabs; clearer 90-second learner story. |
| `/app/institution` | **REMOVE** | Remove alias (use `/teacher`) | Already superseded by `/teacher`. |
| `/app/profile/[username]` | **MERGE** | Accessible Learner Profile & Memory Inspector inside `/app` | Lets student inspect/export/delete semantic & episodic memory cleanly. |
| `/teacher` | **KEEP & REFACTOR** | `/teacher` (Intervention Insights Only) | Remove batches, assignments, attendance, announcements. Show Intervention Insights: cohort join code, at-risk flags (UCI + telemetry), topic misconceptions, Pre/Post gain $g$, CSV export, teacher override. |
| `/admin` | **KEEP & REFACTOR** | `/admin` | Exact 4 capabilities required by Section 9: Users & Roles, Agent Settings (latency threshold, cache TTL, model mode), Curriculum Ingestion Manager (parse/chunk/index inspect), System Monitoring. |
| `/demo` | **KEEP & UPGRADE** | `/demo` | Guided 90-second judge walkthrough (`Start Synthetic Demo` -> Adaptive question + Why? + Trace + Citation + Gain -> Impact view + Reset + Low-bandwidth/offline notice). |
| `/demo-user`, `/demo-admin` | **KEEP** | `/demo-user`, `/demo-admin` | One-click no-password judge shortcuts preserved (Section 5 & 9). |
| `/architecture` | **RESTORE & UPGRADE** | `/architecture` (Dedicated Judge Page) | Replace redirect with full diagram: 9 single-responsibility agents, Bloom+latency algorithm, MCP tool interfaces, RAG pipeline, server function boundary. |
| `/data` | **RESTORE & UPGRADE** | `/data` (Dedicated Judge Page) | Replace redirect with corpus lineage (OpenStax CC BY 4.0, NCTB usable material, UCI ML, Common Voice, ArXiv), prerequisite DAG, chunk & vector index explorer, offline bias/eval harness outputs. |
| `/security` | **RESTORE & UPGRADE** | `/security` (Dedicated Judge Page) | Replace redirect with RBAC rules, prompt-injection & PII sanitization tester, minor consent notice, Export/Delete data controls, EN vs BN bias audit numbers, honest implementation status. |
| `/presentation` | **RESTORE & UPGRADE** | `/presentation` (Dedicated Judge Page) | Full competition showcase: target segments, pricing, explicitly labeled unit-economics assumptions, GTM, competitor matrix (Khanmigo, Duolingo, Century Tech, Coursera Coach), scalability roadmap & KPIs. |
| `/requirements` | **NEW** | `/requirements` (Judge Traceability Matrix) | Every AI Teacher spec requirement -> feature -> exact route -> status (`Implemented` / `Offline Fallback`) -> 30-second verification steps. |
| `/pitchdeck`, `/audit` | **RESTORE & ALIGN** | `/pitchdeck`, `/audit` | Keep truthful aligned pages (replacing dummy redirects) with zero unverified financial claims or inflated metrics. |

### B. Components, Modules & Backend Cleanup

- **Keep Intact (3D Assets & Engine):** `public/models/characters/*.glb`, `public/hdri/studio_small_09_1k.hdr`, `src/components/game3d/MixamoCharacterLoader.ts`, `src/components/game3d/CharacterLobbyViewer.tsx`, and core `ArenaGame3D.tsx` WebGL loop (rewired only so station modals receive adaptive RAG questions!).
- **Remove Unused / Clutter UI:** Legacy `CongressHub.tsx`, `multiplayer-store.ts` (once multiplayer route is removed), shop/coin-balance header clutter, `Teacher announcements` and generic homework modals.
- **Add AI & Backend Modules:**
  - `src/lib/rag-pipeline.ts`: Real chunking, metadata (`subject`, `grade`, `chapter`, `topic`, `source`, `license`), dense token/BM25+vector similarity scoring, re-ranker, prerequisite graph, and abstention when relevance score `< threshold`. Expanded rich dual-subject curriculum corpus (**Physics** & **Chemistry**).
  - `src/lib/ai-agents.ts`: Explicit 9 single-responsibility agent interfaces (`Profiler`, `Retriever`, `DifficultyController`, `QuestionGenerator`, `SocraticTutor`, `HandwritingReviewer`, `LanguageCoach`, `ProgressAnalyst`, `Guardrail`) emitting live `AgentTraceStep[]` on every turn.
  - `src/lib/learner-memory.ts`: Inspectable, exportable, and deletable semantic memory (`grade`, `language`, `per-topic mastery`, `Bloom per topic`) + episodic memory (`recent sessions`, `latency history`, `misconception tags`), clearly separated from synthetic simulation data.
  - `src/lib/evaluation-harness.ts` (+ CLI script `scripts/run-eval.mjs`): Simulates adaptive (Bloom+latency) vs fixed-difficulty baseline cohorts (labeled strictly as simulation) and reports Bangla vs English parity checks.
  - `functions/` (Firebase Cloud Functions v2 TypeScript backend): `/api/tutor`, `/api/vision-grade`, `/api/rag-ingest`, `/api/health` with schema validation, PII/prompt-injection guardrail, in-memory/Firestore cache, rate limiting, and server-side `GEMINI_API_KEY` (graceful deterministic fallback + explicit offline banner when backend/key is not active).

---

## 3. Clean Target Route Map (`Section 9`)

| Group | Canonical Routes |
|---|---|
| **Public Site** | `/`, `/login`, `/signup`, `/forgot-password`, `/how-it-works`, `/for-teachers`, `/docs`, `/privacy`, `/terms` |
| **Student App (`student` guard)** | `/app` (AI Teacher Hub + Diagnostic + Adaptive Tutor + RAG + Impact + Memory), `/app/escape/[id]` (Single-Player 3D Arena fed by Adaptive Engine) |
| **Teacher App (`teacher` guard)** | `/teacher` (Intervention Insights, Cohort Join Code, UCI At-Risk Flags, Pilot CSV Export, Teacher Override) |
| **Admin App (`admin` guard)** | `/admin` (Users & Roles, Agent Settings, Curriculum Ingestion Manager, Monitoring) |
| **Judge & Evidence Routes** | `/demo` (Guided 90s Demo), `/demo-user`, `/demo-admin`, `/requirements`, `/architecture`, `/data`, `/security`, `/presentation`, `/pitchdeck`, `/audit` |

---

## 4. Phased Implementation Roadmap (`Section 12`)

1. **Phase 1 (Current - Awaiting Approval):** Codebase/route audit (`docs/AUDIT-UX.md`), decision log (`docs/DECISIONS.md`), cleanup plan (`docs/CHANGELOG.md`), team template (`docs/TEAM.md`), browser verification on baseline.
2. **Phase 2 (AI Core & Server Functions):**
   - 9-Agent architecture + live Agent Trace panel (`AgentTraceStep`).
   - Adaptive Diagnostic Profiler + semantic/episodic Learner Memory (inspectable/exportable/deletable).
   - 4-quadrant Bloom + Latency Adaptive Controller (`fast+correct`, `slow+correct`, `fast+wrong slip/hint`, `slow+wrong step-down`) + `"Why this question?"` panel.
   - Real RAG Ingestion + Vector/Re-ranking Retrieval over **Physics & Chemistry** (OpenStax CC BY 4.0 + NCTB) with citations & abstention when ungrounded.
   - Equivalent Pre/Post assessment with normalized gain $g$, Pilot Cohort Join Code + CSV Export, Simulation Evaluation Harness, Bilingual Parity Check script, and `functions/` server API + PII/injection guardrails + honest fallback notices.
   - Rewire `ArenaGame3D` single-player stations to consume adaptive engine questions.
3. **Phase 3 (Judge Demo Mode, Traceability & Evidence Pages):**
   - Build guided 90-second `/demo` with synthetic label, reset, weak Wi-Fi / offline fallback banner.
   - Restore & upgrade dedicated `/requirements`, `/architecture`, `/data`, `/security`, `/presentation`, `/pitchdeck`, `/audit`, plus `docs/PITCH-SCRIPT.md` (180s timed) and `docs/JUDGE-QA.md` (15 tough Q&As).
4. **Phase 4 (UX, Scope Cleanup, Home Polish, i18n):**
   - Remove unfinished multiplayer/shop/roadmap/generic-teacher UI (`CHANGELOG.md` updated).
   - Refactor `/teacher` to Intervention Insights only, `/admin` to exact 4 admin tabs, `/app` to streamlined AI Teacher workspace + 3D single-player launcher.
   - Update Home (`/`), Navbar, Footer, `/how-it-works`, `/for-teachers`, complete EN/BN i18n.
5. **Phase 5 (Playwright Smoke Tests, A11y, Performance & Final QA):**
   - Expand `tests/smoke.spec.ts` to cover every kept route + guided 90s demo flow end-to-end, verify `>=85` mobile performance best practices (lazy 3D, crisp bundles, WCAG AA, 360px 0 overflow), produce `docs/FINAL-REPORT.md`, deploy preview/live cleanly.

---
*Phase 1 complete. Waiting for your approval before beginning Phase 2 (AI Core).*
