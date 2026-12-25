# Architectural & Product Decisions Log (`docs/DECISIONS.md`)

---

## ADR-001: Dedicated Finals Upgrade Branch Over Committed UX Baseline
- **Date:** 2026-12-21
- **Context:** Live site (`https://learnescape.web.app`) reflects `feat/ux-production-polish`. Finals work requires aggressive scope pruning and deep AI/RAG changes.
- **Decision:** Committed the live baseline on `feat/ux-production-polish` and branched `feat/ai-teacher-finals` cleanly so zero user/baseline work is lost and each phase remains auditable.

## ADR-002: Server-Side LLM Proxy via Firebase Cloud Functions v2 + Honest Client Fallback
- **Date:** 2026-12-21
- **Context:** `next.config.mjs` enforces `output: "export"` for Firebase Hosting, preventing Next.js Node `/api/*` routes in static builds, while Section 7 mandates zero client API keys, server functions, rate limiting, and caching, and Section 0 forbids faking model output.
- **Decision:** Implement TypeScript endpoints inside `functions/` (Firebase Cloud Functions v2 with schema validation, prompt-injection/PII scrubbing, rate limit, response cache, and server-side `GEMINI_API_KEY`). When the backend function URL or `GEMINI_API_KEY` is unavailable (e.g., offline/Spark environment), the client executes deterministic curriculum RAG + local rubric checks AND visibly displays `"Server LLM unavailable: running grounded curriculum RAG & local rubric fallback (no synthetic AI output)"`.

## ADR-003: Four-Quadrant Bloom + Response Latency Adaptation Policy
- **Date:** 2026-12-21
- **Context:** Prior engine stepped down on every wrong answer regardless of latency.
- **Decision:** Adopt explicit 4-state adaptation rules per answer (`latencyThresholdMs = 14000`, `slipThresholdMs = 3500`):
  1. `correct && latency <= 14000`: Step up Bloom (`min(6, level + 1)`) and increment topic mastery.
  2. `correct && latency > 14000`: Hold current Bloom level to build fluency before escalating.
  3. `!correct && latency <= 3500`: Flag probable slip/guess (`misconception: "rapid_guess"`), **stay at current Bloom level**, and surface a targeted hint.
  4. `!correct && latency > 3500`: Flag conceptual gap, step down Bloom (`max(1, level - 1)`), attach OpenStax/NCTB remedial passage, and re-teach.

## ADR-004: Two Flagship Subjects (Physics & Chemistry) Grounded in OpenStax + NCTB
- **Date:** 2026-12-21
- **Context:** Thin coverage across many subjects makes RAG retrieval shallow and fails Section 3.3.
- **Decision:** Build an end-to-end ingestion/chunking/vector+BM25/re-ranking pipeline focused on **Physics** (Motion & Kinematics, Work/Power/Energy, Optics/Waves) and **Chemistry** (Atomic Structure, Chemical Bonds, Stoichiometry & Limiting Reagents), each with explicit `{subject, grade, chapter, topic, source, license, prerequisiteIds}` metadata and an abstention threshold when retrieved similarity is below cutoff.

## ADR-005: Strict Isolation Between Synthetic Demo/Simulation Data and Real Learner Telemetry
- **Date:** 2026-12-21
- **Context:** Section 0 & Section 6 prohibit mixing simulated baselines with real learner scores.
- **Decision:** Keep all seeded profiles (`/demo`, `/demo-user`) and adaptive-vs-fixed simulation harness data under separate namespaces/labels (`"Synthetic demo data"` / `"Simulated baseline - not real student data"`), stored independently from `learnescape_real_pilot_v1` cohort records.

## ADR-006: Scope Pruning to Winning AI Teacher Loop
- **Date:** 2026-12-21
- **Context:** Section 3 & Section 11 instruct keeping 3D purely as an engagement layer while removing unfinished multiplayer, coin shop, roadmap UI, and generic classroom admin (`batches`, `attendance`, `announcements`).
- **Decision:** Remove `/app/multiplayer`, `/app/inventory`, `/app/leaderboard`, `/games`, coin shop purchases, and generic teacher batch/homework/announcement controls. Refocus `/teacher` solely on Intervention Insights and rewire `/app/escape/[id]` single-player stations to consume adaptive engine questions.

## ADR-007: Phase 2 Build, Mode-Switch Reset & Headless Verification
- **Date:** 2026-12-21
- **Context:** During Phase 2 verification, root `tsconfig.json` attempted to typecheck standalone `functions/` without `functions/node_modules`, `evaluation-harness.ts` imported `BloomTier` from `rag-pipeline-shim.ts`, and switching from `Adaptive Practice` to `Pre-Test Form A` / `Post-Test Form B` after submitting an adaptive item kept `turnResult` non-null.
- **Decision:** Excluded `functions` in root `tsconfig.json`, exported `BloomTier` cleanly, reset `turnResult` and `usedHint` on Pre/Post mode switches in `BloomAdaptiveTutor.tsx`, rebuilt the 45-page static export, and verified all flows with `npx tsc --noEmit`, `npm run eval`, `npm run test:e2e`, and interactive Chromium Playwright verification.

## ADR-008: Standalone Judge Evidence Routes & Non-Zero RAG Score Filtering
- **Date:** 2026-12-22
- **Context:** Six judge routes (`/architecture`, `/data`, `/security`, `/presentation`, `/pitchdeck`, `/audit`) redirected into `/docs?section=...`, `/requirements` did not exist, `/demo` only listed login role buttons, and `retrieveCurriculumPassages()` returned trailing `0.0000`-score padded hits up to `topK`.
- **Decision:** Restored all 6 judge pages as standalone routes, added `/requirements` traceability matrix, upgraded `/demo` into a low-bandwidth guided 90-second synthetic judge runner, added `docs/PITCH-SCRIPT.md` + `docs/JUDGE-QA.md`, and filtered `retrieveCurriculumPassages()` to exclude zero-score chunks (`rerankScore > 0`).

## ADR-009: Phase 4 Scope Pruning & Workspace Streamlining
- **Date:** 2026-12-22
- **Context:** Sections 9, 10, and 11 mandated removing unfinished multiplayer, coin shop, generic teacher batch/announcement controls, and aligning Home, Navbar, Footer, `/app`, `/teacher`, and `/admin` tightly around the AI Teacher loop.
- **Decision:** Pruned `/games`, `/app/multiplayer`, `/app/inventory`, `/app/leaderboard`, `/app/institution`, and coin-shop purchases from `/app/armory`; refactored `/teacher` strictly to Intervention Insights + UCI risk + Teacher Override + CSV export; refactored `/admin` into 4 exact tabs (`Users & Roles`, `Agent Settings`, `Curriculum Ingestion`, `Monitoring`); aligned `/` and public navigation with verifiable codebase counts and a live 4-quadrant interactive policy preview.

## ADR-010: Phase 5 Full E2E Suite, Web Vitals & Final Verification Report
- **Date:** 2026-12-22
- **Context:** Finals freeze requires verified end-to-end tests across every kept route, `/demo` interactive loop verification, mobile Web Vitals/accessibility auditing, and an honest capability/limitation report.
- **Decision:** Expanded `tests/smoke.spec.ts` to 9 comprehensive end-to-end test suites covering all public, judge, and role-guarded workflows; measured mobile Home (`390x844`) Web Vitals via Chromium `PerformanceObserver` (`FCP 556ms`, `LCP 932ms`, `CLS 0`) and DOM accessibility (`0` unlabeled buttons, `0` missing alts, `0px` mobile overflow); documented exact status and honest server/dataset limitations in `docs/FINAL-REPORT.md`.


## ADR-011: World-Delta Mixamo Bone Retargeting & Pre-Cached Bangla Voice Guide ("সাথী")
- **Date:** 2026-12-23
- **Context:** Section 2 & Section 8 require (1) zero horizontal/upside-down 3D characters, and (2) natural Bangla speech for dashboard tours and in-game explanations with math/number pronunciation.
- **Decision (3D Rigging):** Replaced mutating `SkeletonUtils.retargetClip` calls with a pure world-delta quaternion retargeter (`src/lib/` / `MixamoCharacterLoader.ts`) aligned by character neutral facing (`Soldier` = `Math.PI`, `Xbot`/`Michelle` = `0`) and verified upright bone hierarchy across all 18 `(character x animation)` combinations in Chromium.
- **Decision (Bangla TTS Evaluation & Hybrid Architecture):** Evaluated Browser Web Speech (`bn-BD` / `bn-IN`), Google Cloud Text-to-Speech (`bn-IN-Wavenet-A` / `bn-BD` Standard), and Gemini 2.5 Flash TTS for pronunciation of Bangla numbers (`১, ২, ১০`) and spoken physics phrases (`মিটার প্রতি সেকেন্ড`, `ত্বরণ`):
  1. Static/fixed tour lines and UI button explanations (`সাথী / Sathi` onboarding steps) should be pre-generated and cached as zero-latency client speech/audio with instant synchronized Bangla captions so tours work offline and on low Wi-Fi at $0 recurring API cost.
  2. Dynamic hint/explanation speech routes through Web Speech `bn-BD` locally by default and upgrades to Gemini/Cloud TTS on the server (`functions/`) when `GEMINI_API_KEY` or `GOOGLE_APPLICATION_CREDENTIALS` is configured (see `docs/SETUP-NEEDED.md`), with mute, volume, `0.85x/1.0x/1.15x` speed, and skip controls always visible.


## ADR-012: Migration from Firebase Cloud Functions to Cloudflare Workers Gemini Edge Proxy
- **Date:** 2026-12-24
- **Context:** Firebase Cloud Functions v2 requires upgrading `learnescape-4c2c1` to Blaze billing. The founder deployed a dedicated Cloudflare Worker (`https://learnescape-gemini-proxy.nexmentglobal.workers.dev`) with `GEMINI_API_KEY` stored as a Worker secret.
- **Decision:** Removed `functions/` and all Blaze upgrade requirements. Updated `src/lib/server-client.ts`, `Chamber4KhataVision.tsx`, `VisualMathAnalyzer.tsx`, `CreativeQuestionPanel.tsx`, `AdminWorkspaceView.tsx`, and all Judge documentation routes to send OCR, Vision Khata grading, CQ rubric evaluation, tutor synthesis, and station validation requests to the Cloudflare Worker with strict CORS (`https://learnescape.web.app` + `http://localhost`) and deterministic offline fallbacks.
