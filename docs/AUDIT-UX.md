# Learnescape UX, IA & Production Readiness Audit (`AUDIT-UX.md`)

**Branch:** `feat/ux-production-polish`  
**Audit Method:** Full codebase inspection (`src/app`, `src/components`, `src/lib`, `public`, `next.config.mjs`, `package.json`) + automated headless Chromium Playwright sweep (`72` page checks across `21` routes, `1440x900` desktop & `375x812` mobile, `logged_out`, `student`, `teacher`, and `admin` sessions against the built static export `out/`).  
**Constraint Verified:** `next.config.mjs` sets `output: "export"` (static export for Firebase Hosting). All routes and dynamic segments must remain static-export compatible.

---

## 1. Executive Summary of Critical Findings

1. **No Separation Between Public Marketing Site, Student App, Teacher Portal, and Admin:**
   - All 21 routes render the same `Navbar` (`Showcase`, `AI Tutor`, `Dashboard`, `Characters`, `Multiplayer`, `Docs`, Coins, `@tanvir_09`, Sign Out) and the same `Footer` (which exposes `/demo-user`, `/demo-admin`, `/admin`, `/data`, `/security`, `/architecture`, `/presentation`, `/pitchdeck`, `/audit` directly to every public visitor).
   - `AuthProvider` (`src/lib/auth-context.tsx`) initializes `user` to `DEMO_STUDENT` (`@tanvir_09`) whenever `localStorage` is empty. First-time logged-out visitors landing on `/` appear signed in as `@tanvir_09` with `1,250` coins.
2. **Home Page Fails the 5-Second Product Test & Exposes Internal Build Notes:**
   - `/` (`src/app/page.tsx`) displays `"Step 1 Active"`, `"3D Hero Stage"`, and a `"Development Roadmap"` card (`"1. Character standing & animating on hero stage"` .. `"5. 2-8 player multiplayer synchronization"`), alongside `"Open AI Teacher Studio"` and `"Dashboard"` rather than a clear value proposition, 3-step explanation, games/characters preview, teachers section, and FAQ.
3. **Every Non-Arena Route Overflows 375px Mobile (`+59px` Horizontal Scroll):**
   - On `20 / 21` routes (`scrollWidth: 434px` at `innerWidth: 375px`), `Navbar` pushes brand + Bangla toggle + theme toggle + avatar + logout button + hamburger wider than `375px`.
4. **Missing Role-Based Route Guards:**
   - `/app/institution` sits inside the student `/app/*` path, has zero `role === "teacher"` check, and renders a logged-in student's name (`"Tanvir Ahmed"`) under `"INSTRUCTOR COMMAND"` with full batch management and khata inspection access.
   - `/admin` has a client-side gate with `"One-Click Judge Access"` right on the gate UI.
5. **Broken External Images & Missing App Metadata / Error Boundaries:**
   - `avatar.vercel.sh` URLs fail (`ERR_NAME_NOT_RESOLVED` offline/restricted, broken `<img>` alt-text overlapping UI on `Navbar`, `/app` `ScholarCard`, and Leaderboard).
   - Every single route outputs the identical `<title>` (`Learnescape - Interactive 3D Learning Arena`) and `favicon: null`. No `not-found.tsx` or `error.tsx` exists in `src/app/`.
6. **Mixed Visual Systems, Broken Filters, and Mixed i18n:**
   - Color tokens mix legacy Tailwind aliases (`sage-*`, `forest-*`), raw hexes (`#E6F2DD`, `#0E1916` on `/docs`), neon purple (`#030014`, `#0B0816` in `ArenaGame3D`), and `shadcn/ui` dark zinc surfaces (`#09090b`, `#18181b`, `#10b981`).
   - `shadcn/ui` only has 5 primitives (`badge`, `button`, `card`, `progress`, `separator`); most forms, modals, tables, tabs, and alerts are hand-styled raw HTML elements.
   - Changing the Class dropdown (`Class 1..12`) on `/app` and `/admin` leaves `SUBJECTS_CLASS_10` rendered statically.
   - `LanguageContext` leaves many screens (`/app/tutor`, `/app/armory`, `/admin`, `/data`, `/security`, `/architecture`, `/presentation`, `/pitchdeck`, `/audit`, `ArenaGame3D`) mostly English even when Bangla (`bn`) is active, and `html[lang]` never updates from `"en"`.

---

## 2. 3D Module Boundary Audit (Preserve Intact)

Gameplay logic lives cleanly isolated inside:
- `src/lib/characters.ts`: 3 rigged Mixamo characters (`aria-vanguard` / `Soldier.glb`, `nyx-cipher` / `Xbot.glb`, `tanvir-striker` / `Michelle.glb`). Note: `ARENA_3D_MODES` in this file contains dev text (`"Arena Mode (In Development)"`, `"Step 1 Active"`, `"Step 2+ Target"`) that must be cleaned or excluded from UI copy.
- `src/components/game3d/MixamoCharacterLoader.ts`: Loads `public/models/characters/*.glb` via Three.js `GLTFLoader` + `SkeletonUtils.clone` with shared animations (`idle`, `walk`, `run`, `sneak`, `victory`, `agree`). Keep untouched.
- `src/components/game3d/CharacterLobbyViewer.tsx`: Renders 3D hero on HDRI stage (`public/hdri/studio_small_09_1k.hdr`). Only its loading text (`"Loading 3D character..."`) / wrapper styling should be polished into a shadcn skeleton/loading state while preserving the Three.js scene.
- `src/components/game3d/ArenaGame3D.tsx` + `src/components/game/EscapeRoomCanvas.tsx` + `Chamber1..4` + `EscapeDebriefModal.tsx`: Interactive 3D escape arena mounted at `/app/escape/[id]`. Only wrap in proper layout/headers and keep 3D physics, Three.js scene, and chamber gameplay intact.

---

## 3. Complete Route-by-Route Audit (All 21 Existing Routes)

| # | Route | Intended Audience | Auth / Guard State Today | Desktop (1440px) & Mobile (375px) Issues | Unfinished Copy, Broken States, & Style Inconsistencies |
|---|---|---|---|---|---|
| 1 | `/` | Public / Logged-out visitors | Auto-logged in as `@tanvir_09` by default | Desktop OK (`0px` overflow); Mobile overflows `+59px` (`434px`) | Shows `"Step 1 Active"`, `"3D Hero Stage"`, `"Development Roadmap"` (`1..5`), `"3. Shooting, bots, questions"` type copy, `"Read Technical Docs"`, and `@tanvir_09` + coins in header. Lacks 5-sec clarity, 3-step guide, games preview, teachers section, FAQ. |
| 2 | `/app` | Student | Accessible when logged out; no role redirect | Desktop OK; Mobile `+59px` overflow; `<h1>` missing (`""`) | Shows `"Leaderboard (Demo)"`, broken `avatar.vercel.sh` `<img>` alt-text overlapping `Lv.13` badge in `ScholarCard` and Leaderboard rows; Class selector dropdown ignores selected class and always renders `SUBJECTS_CLASS_10`; mixes `"Curriculum chapters prepared for upcoming arena missions"`. |
| 3 | `/app/armory` | Student | Accessible when logged out | Desktop OK; Mobile `+59px` overflow | Mixes Bangla/English (headers/stats like `Mobility Rating`, `Aim Stability`, `Match Coin Multiplier`, `Currently Equipped` stay English in `bn` mode). |
| 4 | `/app/multiplayer` | Student | Accessible when logged out | Desktop OK; Mobile `+59px` overflow | Dead end! Displays `"Step 5 Target: Multiplayer Lobby"`, `"Bot Backfill Slot (7 slots) - Queued for Step 3 & Step 5"`, and only button `"Return to Step 1 Showcase"` instead of launching a match (`?mode=multiplayer`). |
| 5 | `/app/tutor` | Student | Accessible when logged out | Desktop OK; Mobile `+59px` overflow; 7 broken/network errors | Mostly English-only UI across all 5 tabs (`Bloom RAG`, `Visual Math Grader`, `ESL Voice Agent`, `Socratic Mode`, `Career Paths`). No Breadcrumbs or shared page header pattern. |
| 6 | `/app/institution` | Teacher / Institution | **NO GUARD** (students & logged-out users reach it freely) | Desktop OK; Mobile `+59px` overflow | Shows `"Tanvir Ahmed"` (student's `fullName`) under `"INSTRUCTOR COMMAND"` when visited as student or even teacher without `fullName`; uses raw `fixed` modals instead of shadcn Dialog; uses external Unsplash image; uses legacy `sage-*`/`forest-*` tokens. |
| 7 | `/app/escape/[id]` | Student | Accessible when logged out | Mobile `0px` overflow (`1` error), dark purple palette | Uses legacy `#030014` / `#0B0816` neon purple colors inconsistent with rest of app; hardcoded English HUD labels (`CONTROLS`, `REWARD`). No breadcrumb back to app shell cleanly. |
| 8 | `/app/profile/[username]` | Student / Public share | Renders `DEMO_STUDENT` for any `[username]` | Mobile `+59px` overflow; `<h1>` missing (`""`) | Ignores `[username]` lookup (always clones `DEMO_STUDENT` milestones/scores) and uses legacy `sage-mist`/`forest-surface` palette + `Navbar`/`Footer`. |
| 9 | `/admin` | Super Admin (`contactsandipta@gmail.com`) | Weak gate on page; includes `"One-Click Judge Access"` bypass button | Mobile `+59px` overflow | Uses legacy `sage-*`/`forest-*` palette; Class dropdown ignores filter (always renders `SUBJECTS_CLASS_10`); raw `<button>` `"Add New Chapter / PDF Reference"` does nothing (dead button); `"Vision OCR Pipeline (Simulated)"`. |
| 10 | `/demo-user` | Judges / Demo | Public auto-login route exposed in Footer | Mobile `+59px` overflow | Should be moved behind `/demo` or dev/demo flag, hidden from production public footer; still uses `sage-mist`/`forest-obsidian`. |
| 11 | `/demo-admin` | Judges / Demo | Public auto-login route exposed in Footer | Mobile `+59px` overflow | Exposes admin shortcut in public footer; uses `"Authenticating Super Admin Session"`, `sage-mist`/`forest-obsidian`. |
| 12 | `/login` | Logged-out users | No email/password fields, no validation, no forgot password | Mobile `+59px` overflow | Role selector only; exposes `"CONGRESS EVALUATION ONE-CLICK SHORTCUTS"` (`Demo Student`, `Demo Admin`); renders `sage-mist` classes. |
| 13 | `/signup` | Logged-out users | No email/password fields or validation | Mobile `+59px` overflow | Only picks Student/Teacher and redirects to `/onboarding?role=...` without real account creation or error states. |
| 14 | `/onboarding` | New Student / Teacher | No onboarding check/guard if skipped | Mobile `+59px` overflow | Missing grade-appropriate starter character picker + language choice step; uses legacy `sage-mist`/`forest-*` styling; raw `<select>` and inputs. |
| 15 | `/docs` | Public / Technical Docs | Mixed in main top nav | Mobile `+59px` overflow | Uses legacy sage hex palette (`bg-[#E6F2DD]`, `dark:bg-[#0E1916]`); displays `"Next.js 15 + Port 3001"` and `"Congress Evaluator Routes (10 Public Entry Points)"`. |
| 16 | `/data` | Internal / Technical Docs | Exposed in Footer | Mobile `+59px` overflow | Shows `"Section 10.8 Evaluation: Route 5 of 10"`, mostly English, `sage-*`/`forest-*` palette. Belongs under `/docs/data` or `/docs`. |
| 17 | `/security` | Legal / Security Docs | Exposed in Footer as both Security & Privacy | Mobile `+59px` overflow | Shows `"Section 10.8 Evaluation: Route 6 of 10"`; lacks dedicated `/privacy` and `/terms` pages (`Footer` bottom bar links `Privacy & Security` -> `/security`). |
| 18 | `/architecture` | Internal / Technical Docs | Exposed in Footer | Mobile `+59px` overflow | Shows `"Section 10.8 Evaluation: Route 7 of 10"` and **`"5 Custom MCP Servers Built For Learnescape (+3 Each + Reuse Bonus)"`** rubric text! |
| 19 | `/presentation` | Congress / Showcase | Exposed in Footer | Mobile `+59px` overflow | Shows `"Section 10.8 Evaluation: Route 8 of 10"` and unverified stats (`"Bangladesh's 37 Million Learners"`, `"up to 40%"`). Legacy `sage-*`/`forest-*` classes. |
| 20 | `/pitchdeck` | Congress / Investors | Exposed in Footer | Mobile `+59px` overflow; `<h1>` missing (`""`) | Unverified financial figures (`$404B`, `$3.2B`, `$24M`, `37M+ students`, `399 BDT / mo`); legacy `sage-*`/`forest-*` classes. |
| 21 | `/audit` | Internal Evaluation | Exposed in Footer + `Navbar`? (Footer) | Mobile `+59px` overflow | Internal judge verification checklist claiming `"8 / 8 AI Teacher Track Capabilities Implemented"`; uses shadcn Cards but inconsistent with `sage-*` sister pages. |

### Discovered Dead Ends, Missing Pages & Unreferenced Links
- **Missing Standard Legal/Public Pages:** No `/privacy`, `/terms`, `/games`, `/how-it-works`, `/for-teachers`, `/contact`, `/forgot-password`, or `/demo`.
- **Missing Error Pages:** No `src/app/not-found.tsx` (uses generic Next static `404.html`) and no `src/app/error.tsx`.
- **Dead Buttons Observed:**
  - `/app/institution` -> `"Publish Mission to Batch"` just closes the modal without saving to state; `"Export Matrix"` only shows a temporary notice without downloading a real CSV.
  - `/admin` -> `"Add New Chapter / PDF Reference"` buttons, `"Audit Logs"`, `"Audit Batches"` are inert buttons with zero handlers.
  - `/app/multiplayer` -> `"Return to Step 1 Showcase"` leads back to `/` instead of launching the 3D Arena match (`?mode=multiplayer`).
- **Typography & Font Gap:** `layout.tsx` imports `Inter` and `Hind Siliguri`, sets `className="dark"`, and `LanguageProvider` toggles `.font-bangla` on `document.documentElement` only inside `setLanguage()`, NOT on initial mount when `l2s_lang === "bn"` is loaded from `localStorage`.

---

## 4. Proposed Information Architecture (3 Separated Areas)

Every visitor and logged-in role enters a clean, boundary-enforced layout shell:

### Area A: Public Marketing & Auth Site (`PublicLayout`)
- **Navbar:** Brand logo (`Learnescape`), 4 concise links (`Games`, `How it Works`, `For Teachers`, `Docs`), `EN / বাংলা` language switch, Theme switch, plus:
  - Logged out: `Log in` button + `Get started` primary CTA.
  - Logged in: `"Go to dashboard"` CTA linking directly to the user's role home (`/app`, `/teacher`, or `/admin`) - never showing in-app coins, avatar dropdown, or student links on public marketing pages.
  - Mobile (`< 768px`): Clean sheet/drawer menu keeping the top bar strictly under `360px` (`0px` horizontal overflow).
- **Footer:** 4 crisp columns:
  1. `Product` (`/games`, `/how-it-works`, `/for-teachers`)
  2. `Resources` (`/docs`, `/docs/architecture`, `/docs/data`)
  3. `Legal` (`/privacy`, `/terms`, `/docs/security`)
  4. `Contact` (`mailto:contactsandipta@gmail.com` + creator attribution)
  - Zero internal `/demo-*`, `/admin`, `/audit`, or hackathon rubric links in the public footer.

### Area B: Student App (`/app/*`, `AppShell` with collapsible `shadcn` Sidebar)
- **Top Bar:** Sidebar trigger, dynamic Breadcrumbs, Coin Balance pill, Notifications popover, `EN / বাংলা` switch, Theme switch, Profile dropdown (Profile, Settings, Sign Out).
- **Sidebar Groups:**
  - **Home:** Dashboard (`/app`)
  - **Play:** 3D Arena (`/app/arena` / `/app/escape/[id]`), Multiplayer (`/app/multiplayer`)
  - **Learn:** AI Tutor (`/app/tutor`), Practice (`/app/practice`), Progress (`/app/progress`)
  - **Collection:** Characters (`/app/armory`), Inventory (`/app/inventory`)
  - **Community:** Leaderboard (`/app/leaderboard`)
- **Mobile Bottom Tab Bar (`< 768px`):** 4 core tabs (`Home`, `Play`, `Learn`, `Collection`) + Profile/More via drawer.
- **Route Guard:** Requires `student` (or `admin` preview with explicit switcher). Logged-out visitors redirect cleanly to `/login?next=/app`. Teachers redirect to `/teacher`.

### Area C: Teacher (`/teacher/*`) & Super Admin (`/admin/*`) (`AppShell` with Role Menus)
- **Teacher Sidebar (`/teacher/*`):** Overview (`/teacher`), Batches (`/teacher/batches`), Assignments (`/teacher/assignments`), Khata Review (`/teacher/reviews`).
- **Admin Sidebar (`/admin/*`):** Curriculum CMS (`/admin`), Users & Governance (`/admin/users`), AI Telemetry (`/admin/telemetry`).
- **Route Guards:** Strict client-side guards matching `user.role`:
  - `/teacher/*` requires `role === "teacher"` (otherwise shows clean Access Denied / redirects to user's own dashboard).
  - `/admin/*` requires `role === "admin"` (`contactsandipta@gmail.com`).
- **Demo Accounts:** Consolidated into `/demo` (and clearly labeled `"Demo Access"` link on `/login`, gated/flagged via `NEXT_PUBLIC_ENABLE_DEMO` when deploying strictly without demos).

---

## 5. Complete Route Map (Old -> New & Redirect/Alias Plan)

| New Canonical Route | Area | Purpose | Legacy Route Handling |
|---|---|---|---|
| `/` | Public | Nexira-inspired Home (`Hero + 3D Character`, verified metrics only, `How It Works`, `Games Preview`, `Characters/Rewards`, `For Teachers`, `FAQ`, `Final CTA`) | Replaces dev-roadmap showcase |
| `/games` | Public | Playable 3D arenas showcase & modes overview | New |
| `/how-it-works` | Public | 4-chamber mastery loop + Khata vision + AI Tutor walkthrough | New |
| `/for-teachers` | Public | Batch management, khata grading review, classroom workflow | New |
| `/docs` | Public | Unified Documentation hub (sub-tabs/pages for `Architecture`, `Data Pipeline`, `Security`, `System Audit`, `Showcase`, `Pitch Deck`) | Absorbs `/data`, `/architecture`, `/security`, `/audit`, `/presentation`, `/pitchdeck` cleanly under `/docs/*` with redirect aliases from old paths so existing links never 404 |
| `/privacy` & `/terms` | Public | Dedicated privacy policy (COPPA/student safety) & terms of service | New (replaces footer `/security` ambiguity) |
| `/login` | Auth | Email + password login, inline validation, `Forgot password?`, role support, clear `"Try Demo Accounts"` -> `/demo` | Replaces role-only `/login` |
| `/signup` | Auth | Account creation with role picker, validation, password rules -> triggers `/onboarding` | Replaces `/signup` |
| `/forgot-password` | Auth | Password reset request flow with confirmation state | New |
| `/onboarding` | Auth | First-login 3-step setup: `1. Language (EN/বাংলা)`, `2. Grade / Class or Subject`, `3. Starter 3D Character` -> Dashboard | Upgrades existing `/onboarding` |
| `/demo` | Demo | Dedicated Demo Mode launcher (`Student`, `Teacher`, `Super Admin` clearly labeled as simulated demo accounts) | Replaces `/demo-user` & `/demo-admin` (keep `/demo-user` & `/demo-admin` as thin redirects to `/demo?preset=...` if needed) |
| `/app` | Student | Focused Student Dashboard (`Continue playing` primary CTA + <=6 above-fold widgets: today's tasks, coin balance, level/XP, recent matches, recommended next topic, teacher announcements) | Refactored `/app` |
| `/app/arena` | Student | Chapter & arena selector launching 3D Escape Arena | New hub linking to `/app/escape/[id]` |
| `/app/escape/[id]` | Student | Full-screen wrapped 3D Arena + Chambers 1-4 (gameplay untouched) | Existing route kept & restyled shell |
| `/app/multiplayer` | Student | Co-op & 1v1 Room Lobby with working launch into 3D arena | Fixed `/app/multiplayer` |
| `/app/tutor` | Student | AI Teacher Studio (5 modes, full EN/BN i18n) | Kept + standardized UI |
| `/app/practice` | Student | Adaptive drills & weak-spot exercises | New |
| `/app/progress` | Student | Syllabus completion & Bloom mastery breakdown | New |
| `/app/armory` | Student | Character collection & 3D stage unlock/equip | Kept + standardized UI |
| `/app/inventory` | Student | Badges, boosts, unlocked themes/titles | New |
| `/app/leaderboard` | Student | Class & squad rankings | Extracted cleanly from dashboard sidebar |
| `/app/profile/[username]` | Student | Public/shared Scholar Card (`generateStaticParams` compatible) | Fixed offline avatars + real username display |
| `/teacher` (+ sub-tabs/views) | Teacher | Teacher Overview, Batches, Assignments, Khata Review | Replaces `/app/institution` (`/app/institution` redirects cleanly to `/teacher`) |
| `/admin` (+ sub-tabs/views) | Admin | Curriculum CMS (functional Class 1-12 filter + add modal), User Governance, AI Telemetry | Refactored `/admin` with strict guard |
| `not-found` & `error` | Global | Branded 404 & Error recovery UI (`Go Home` / `Retry`) | New (`src/app/not-found.tsx`, `src/app/error.tsx`) |

---

## 6. Design System & Component Standardization Plan

1. **Single Source of Tokens (`src/app/globals.css` & `tailwind.config.ts`):**
   - Consolidate onto one coherent `shadcn/ui` dark-first + clean light token set (`--background`, `--foreground`, `--card`, `--primary` Emerald/Sage accent `#10b981` / `#059669`, one subtle secondary slate/cyan accent, unified spacing/radius/shadow/z-index tokens). Remove competing `sage.*` / `forest.*` / `#E6F2DD` / `#030014` one-off colors.
   - **Typography:** Load `Plus Jakarta Sans` (or `Inter`) + `Hind Siliguri` (max 2 fonts), clear scale (`display`, `h1`, `h2`, `h3`, `body`, `caption`, `mono`), dynamically syncing `document.documentElement.lang` and font class on load and toggle.
2. **Standardized UI Components (`src/components/ui/` + `src/components/shared/`):**
   - Expand `shadcn/ui` set: `Button`, `Card`, `StatCard`, `DataTable`, `Tabs`, `Dialog` (Modal), `Toast` / notification banner, `EmptyState`, `Skeleton`, `ErrorState`, `PageHeader`, `Breadcrumbs`, `FormField` (`Input`, `Label`, `Select`), `Avatar` (local fallback, zero external URL crashes), `Sidebar`, `Sheet` (mobile drawer), `Accordion` (FAQ).
3. **Motion System (`framer-motion`):**
   - Create shared motion primitives respecting `useReducedMotion()` (`FadeInSection`, `StaggerGrid`, `AnimatedCounter`, smooth scroll-reveal & subtle parallax on public Home).
4. **Honest Copy & Strict i18n:**
   - Dedicated `src/locales/en.json` and `src/locales/bn.json` dictionaries covering 100% of navigation, auth, marketing, student/teacher/admin UI, loading/empty/error states.
   - Remove ALL unverified numbers (`37M+`, `$404B`, `85%`, `up to 40%`, `96.4%`) unless explicitly marked as client-side interactive demos or replaced with real verified project counts (`3 rigged Mixamo characters`, `Class 1-12 curriculum catalog`, `4 learning chambers per mission`, `5 AI tutor modes`).

---

## 7. Phased Migration Plan (Approval Gated)

- **Phase 2: Design System & App Shell**
  - Clean unified design tokens (`globals.css`, `tailwind.config.ts`), load fonts + dynamic `html[lang]`, add standardized `shadcn/ui` & shared primitives (`Sidebar`, `Dialog`, `Tabs`, `Avatar`, `StatCard`, `DataTable`, `PageHeader`, `Breadcrumbs`, `EmptyState`, `Skeleton`, `ErrorState`, `FormField`, `Toast`), build `PublicLayout` (with mobile-safe navbar + 4-col footer) and `AppShell` (collapsible sidebar + mobile bottom tab bar + role guards), add `not-found.tsx`, `error.tsx`, `favicon`/`icon.svg`.
- **Phase 3: Public Home Page + Auth + Onboarding**
  - Build Nexira-inspired animated Home (`/`) with real 3D character hero (lazy-loaded canvas), verified stats only, 3-step How It Works, Games preview, Characters/Rewards, For Teachers, FAQ, Final CTA.
  - Build `/games`, `/how-it-works`, `/for-teachers`, `/privacy`, `/terms`.
  - Rebuild `/login`, `/signup`, `/forgot-password`, `/onboarding` (language + grade + starter character picker), and `/demo`. Fix `AuthProvider` so logged-out visitors stay logged out.
- **Phase 4: Student Dashboard & Core Student Pages**
  - Redesign `/app` (`Continue playing` CTA + <=6 focused above-fold widgets, real announcements/tasks, working Class selector).
  - Build/refactor `/app/arena`, `/app/multiplayer` (working match start), `/app/tutor`, `/app/practice`, `/app/progress`, `/app/armory`, `/app/inventory`, `/app/leaderboard`, `/app/profile/[username]`. Wrap `/app/escape/[id]` in consistent theme chrome without altering 3D gameplay.
- **Phase 5: Teacher & Admin Areas, Internal Docs Cleanup, Complete i18n**
  - Move & guard `/teacher/*` (with working batch assignment + real CSV export download + local khata preview fallback) and `/admin/*` (working CMS class filter + add chapter modal + user governance + AI telemetry).
  - Consolidate `/data`, `/security`, `/architecture`, `/presentation`, `/pitchdeck`, `/audit` cleanly under `/docs/*` with redirect support, stripping developer/hackathon rubric copy.
  - Complete 100% EN/BN JSON translation dictionaries across all pages.
- **Phase 6: Metadata, Performance, Accessibility & Playwright Smoke Tests**
  - Add per-route `<title>`, meta descriptions, Open Graph tags, `generateMetadata` / client title helpers, focus rings, ARIA labels, lazy-load 3D bundles (`next/dynamic` `ssr: false`), verify Lighthouse performance >= 85 mobile / 0 layout shift / 0 overflow at 360px & desktop, add Playwright smoke test suite (`home`, `signup`, `login`, `role dashboards`, `navigation`, `route guards`).

---
*Ready for review. Awaiting your approval of `docs/AUDIT-UX.md` to proceed to **Phase 2: Design System & App Shell**.*
