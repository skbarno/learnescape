# Learnescape Upgrade Progress (`docs/PROGRESS.md`)

Plain-language progress tracker for non-technical founder review. Code freeze: Evening of 25 Dec 2026.

## Status Summary
- **Branch:** `feat/learnescape-v2-finals`
- **Live Site Baseline:** https://learnescape.web.app

## Phase Plan (Building All 8 Phases Continuously)
- [x] **Phase 1 - Fix Visible Problems (Verified in Chromium Desktop + 390px Mobile):**
  - Removed Teacher role, routes (`/teacher`, `/for-teachers`), and all batch management menus completely (`student` and `admin` only).
  - Replaced plain-text math (`a^2`) with real KaTeX + `mhchem` rendering (`MathText.tsx`), on-screen math keyboard (`MathKeyboardInput.tsx`), and deterministic `mathjs` verification (`math-checker.ts`).
  - Stripped raw RAG/JSON/markdown leaks and student-facing jargon via `safe-render.ts` across dashboards and chambers.
  - Set Bangla (`Hind Siliguri` + `Noto Sans Bengali`) as the default UI font and language across `/` and `/app`.
  - Fixed 3D character retargeting and scale across all 3 Mixamo models (`Soldier.glb`, `Xbot.glb`, `Michelle.glb`) across all animations (`Stand`, `Walk`, `Run`, `Sneak`, `Celebrate`) using world-delta bone retargeting (`MixamoCharacterLoader.ts`) so zero characters render upside down, horizontal, or giant.
  - Made the 3D Arena viewport full-screen with close third-person follow camera, tiled PBR floor, 3D beveled coins, and Bangla controls (`phase1-arena-desktop.png`, `phase1-task-katex-desktop.png`).
- [x] **Phase 2 - Sign-Up, Class Filter & Voice Tour (Verified in Chromium Desktop + 390px Mobile):**
  - Added Guest Trial access on Class 9 Physics Chapter 1 (`/app/escape/phy-c9-ch01`) with automatic reward carry-over when the learner creates an account (`auth-context.tsx`).
  - Added Google sign-in button with clear environment notice when Firebase client config is missing, under-13 parental consent notice, moderated `@username` handle validation, Class 1-12 / Others selector, and Bangla/English version choice.
  - Built **সাথী (Sathi) Spotlight Voice Guide Tour** (`BanglaVoiceTour.tsx` + `voice-guide.ts`) with captions, replay, mute, volume, speed (`0.85x/1x/1.15x`), skip, and Help replay trigger in the top bar.
  - Verified Class 5 shows an honest empty curriculum state instead of fake chapters (`phase2-class5-empty.png`).
- [x] **Phase 3 - Curriculum & Exam Task Engine (Verified in Chromium Desktop + 390px Mobile):**
  - Built Zod-validated Bangladesh Exam Task Engine (`task-schemas.ts`) with Simple, Multi-Statement (বহুপদী সমাপ্তিসূচক), and Common-Stem (অভিন্ন তথ্যভিত্তিক) MCQs + retry-generates-new-variant logic (`Chamber1Recall.tsx`, `Chamber2Puzzle.tsx`).
  - Built full 4-part Creative Question (`সৃজনশীল প্রশ্ন CQ`: ক, খ, গ, ঘ) panel (`CreativeQuestionPanel.tsx`) with voice dictation, `mathjs` verification, per-part rubric feedback, NCTB 2025 page citations, and "Report issue" button.
  - Built interactive Vernier Calipers / Kinematics / Ionic Bond Simulation Station (`InteractiveSimTask.tsx`) inside 3D Escape Station 3.
  - Added PDF/Bijoy Legacy Encoding Detector + Draft Question Review Queue + Reported Issues Queue inside Admin Curriculum tab (`pdf-bijoy-detector.ts`, `AdminWorkspaceView.tsx`).
- [x] **Phase 4 - 3D Worlds, Plaza Lobby, Wardrobe & Voice Guide (Verified in Chromium Desktop + 390px Mobile):**
  - Built Zod-validated `LevelBlueprintSchema` (`level-blueprint.ts`) driving level geometry, stations, gates, collectibles, timer, and star ratings.
  - Upgraded `/app/arena` (`ArenaHubView.tsx`) into a **3D Hub Plaza Lobby** with quick navigation portals, 3 distinct worlds (Science Research Complex, Ancient Library & Temple, Eco-Bio City District), and a Weak-Device 2D Fallback toggle.
  - Expanded `CHARACTERS_3D` to 6 upright Mixamo hero outfits with Bangladeshi styles + Wardrobe customization slots (`wardrobe.ts`, `ArmoryView.tsx`) earned strictly through learning coins (zero loot boxes or real money).
  - Added 4-second cinematic intro camera flyover, top-right Radar mini-map, objective compass distance indicator, Pause/Graphics Quality settings menu, WebAudio sound effects, and In-Game Bangla Voice Guide captions inside `ArenaGame3D.tsx`.
- [x] **Phase 5 - Multiplayer Race, Co-Op, Friends & Class Leaderboards (Verified in Chromium Desktop + 390px Mobile):**
  - Built `/app/friends` (`FriendsView.tsx`, `multiplayer-engine.ts`) with `@username` search, friend invites, block/report safety controls, party invite code/link, ready check, and 20s class matchmaking that auto-fills with clearly labeled `"এআই সহপাঠী / AI classmate"` bots.
  - Added both **Race Escape** and **Co-Op Escape** modes inside `ArenaGame3D.tsx` alongside safe preset quick-chat emotes (zero stranger free-text chat).
  - Built `/app/leaderboard` (`LeaderboardView.tsx`) displaying `@username` handles only (zero public real names) across All-Time, Season 1, Weekly, and Friends scopes.
  - Added authoritative `/validate-answer` duplicate/timing check endpoint via Cloudflare Worker (`server-client.ts`).
- [x] **Phase 6 - Game Builder Chatbot & "Others" Uploads (Verified in Chromium Desktop + 390px Mobile):**
  - Built `/app/my-games` (`MyGamesView.tsx`, `game-builder-pipeline.ts`) where learners type any concept (e.g. "আলোর প্রতিসরণ নিয়ে একটি গেম বানাও"), see a structured plan with textbook citations, run Zod schema validation + second-pass answer key audit (`verifyGeneratedAnswerKeys`), and compile directly into playable 3D levels (`Play Now` & Share link).
  - Built "Others" private PDF/image upload panel (`PrivateUploadSchema`: 10 MB limit, format allowlist, copyright notice, private-by-default) detecting concepts for 1-click game creation, plus "Report issue" -> Admin queue.
- [x] **Phase 7 - Seasons, Daily Missions & Healthy Engagement (Verified in Chromium Desktop + 390px Mobile):**
  - Built 7-week free cosmetic Season 1 track (`SEASON_1_TRACK` in `seasons-wellbeing.ts` + `ProgressView.tsx`) unlocked solely by earned chapter XP (zero real money, zero loot boxes).
  - Added non-shaming Free Streak Freeze button, 60-minute soft play-time break reminder banner (`AppShell.tsx` + live Preview toggle), Parent Weekly Summary card, and 1-click learner data JSON export.
- [x] **Phase 8 - Judge Pages, Pitch Docs, Bangla Checklist & Final QA (Verified in Chromium Desktop + 390px Mobile):**
  - Updated `/demo` with 1-click Class 9 Physics Chapter 1 Race vs AI Classmate launcher alongside the low-bandwidth 90s adaptive loop.
  - Updated `/requirements` traceability matrix, `docs/JUDGE-QA.md`, `docs/TEST-CHECKLIST-BN.md`, and `docs/FINAL-REPORT.md`.
  - Expanded `tests/smoke.spec.ts` covering all 6 end-to-end workflows (6/6 passing) plus math sanitizer and EN/BN parity checks.
