# Changelog & Scope Cleanup Log (`docs/CHANGELOG.md`)

All entries below track route/feature classifications (`KEEP`, `MERGE`, `REMOVE`, `ADD`) made for the LearnSphere AI Teacher Finals upgrade (`feat/ai-teacher-finals`).

## Planned Cleanup (Audited in Phase 1 - Executed in Phases 2-4)

### REMOVED / HIDDEN
- `/app/multiplayer` & `src/lib/multiplayer-store.ts`: Unfinished multiplayer lobby removed per Sections 3 & 11.
- `/app/inventory` & coin-shop unlocking UI on `/app/armory`: Removed coin shop bloat; hero selection retained as clean engagement layer inside `/app`.
- `/app/leaderboard`: Removed social leaderboard clutter to keep learner focus on personal mastery and normalized score gain.
- `/games`: Removed redundant game showcase route (3D arena engagement is introduced concisely inside `/` and `/app`).
- Generic Teacher Management in `/teacher` (`Create Batch`, `Assign Homework Mission`, `Teacher announcements` widget on `/app`, `Active Batches` switcher): Removed per Section 11; `/teacher` refocused strictly on **Intervention Insights**.

### MERGED / REFOCUSED
- `/app/practice`, `/app/progress`, `/app/arena`, `/app/tutor`, `/app/profile/[username]`: Consolidated cleanly into the unified Student AI Teacher Workspace (`/app`) with focused tabs/panels (Diagnostic Profiler, Adaptive Tutor + Trace, Curriculum RAG Q&A, Pre/Post Impact, Socratic/Khata/Voice/Career modes, Memory Inspector, and 1-click Single-Player 3D Arena round).
- `/app/institution`: Remains removed in favor of `/teacher`.

### RESTORED / ADDED FOR AI TEACHER & JUDGE RUBRIC
- Dedicated Judge Evidence Routes (replacing previous `/docs?section=...` redirects): `/architecture`, `/data`, `/security`, `/presentation`, `/requirements` (new traceability matrix), plus truthful `/pitchdeck` and `/audit`.
- Server Functions Backend (`functions/`): Server-side model gateway, schema validation, PII & prompt-injection guardrails, caching, rate limiting.
- Evaluation & Fairness Tooling: Adaptive-vs-fixed simulated benchmark harness + EN/বাংলা parity check script.
- Documentation Templates: `docs/DECISIONS.md`, `docs/TEAM.md`, `docs/CHANGELOG.md`, `docs/PITCH-SCRIPT.md` (Phase 3), `docs/JUDGE-QA.md` (Phase 3), `docs/FINAL-REPORT.md` (Phase 5).


## Learnescape v2 Finals Upgrade (`feat/learnescape-v2-finals`)

### Phase 1 - Teacher Removal, Math Rendering, Bangla-First UI & 3D Rig Fix
- **REMOVED:** `src/app/teacher/`, `src/app/for-teachers/`, `src/components/teacher/`, `src/components/marketing/ForTeachersView.tsx`, `TEACHER_BATCHES` in `curriculum-data.ts`, and all `teacher` role guards/navigation entries.
- **ADDED:** `src/lib/safe-render.ts`, `src/lib/math-checker.ts`, `src/components/shared/MathText.tsx`, `src/components/shared/MathKeyboardInput.tsx`, `scripts/test-math-sanitizer.mjs`.
- **FIXED:** `MixamoCharacterLoader.ts` world-delta Mixamo retargeting (zero horizontal/upside-down/oversized characters across all animations), `CharacterLobbyViewer.tsx` `ResizeObserver` framing, `ArenaGame3D.tsx` full-viewport Bangla arena & beveled crystals.
