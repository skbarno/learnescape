# Phased Implementation Plan & Verification Checklist
## Learnescape - AI-Native Gamified EdTech SaaS
**Target Domain:** learnescape.com  
**Developed by:** Sandipta Karmakar Barno  
**Track:** LearnSphere AI (AI Teacher), International AI Builders Congress 2026  

---

## Phase 1: Foundations, Theme Tokens & Living Documentation
- [x] Create `/docs` directory and 7 living architectural documents.
- [x] Initialize Next.js 15 App Router project with TypeScript and Tailwind CSS.
- [x] Configure strict design tokens: `#659287` (Deep Sage), `#88BDA4` (Meadow Mint), `#B1D3B9` (Soft Sage), `#E6F2DD` (Botanical Mist), `#162622` (Deep Forest Slate), `#F4F9F1` (Off-White).
- [x] Implement Google Fonts loader for `Poppins` (English) and `Hind Siliguri` (Bengali).
- [x] Build global `LanguageContext` (`bn` / `en`) with persistent top navbar switch.
- [x] Build Dark Mode toggle system (`#0E1916` canvas).
- [x] Integrate Congress Hub persistent navigation linking all 10 evaluation routes.

---

## Phase 2: Mock Database Layer & Rich Seed Data
- [x] Create in-memory and local persistent mock database service for instantaneous client and SSR rendering.
- [x] Populate NCTB Classes 1 through 12 with realistic Bangladesh curriculum (Physics, Chemistry, Biology, Higher Math, General Math, ICT, Bangladesh & Global Studies, English, Bangla).
- [x] Seed pre-populated student profile for `@tanvir_09` (Class 10, Gold Tactician, 68% syllabus mastery, active friends, escape history).
- [x] Seed pre-populated teacher profile for Master Rafiqul Islam with active batches ("Class 10 Science - Section B") and student performance data.
- [x] Seed Super Admin profile (`contactsandipta@gmail.com`).

---

## Phase 3: The Interactive Escape Room Engine
- [x] Build 4-chamber sequential gameplay engine:
  - Chamber 1: Conceptual Reconnaissance (Timed terminology/formula matching).
  - Chamber 2: The Analytical Conundrum (Interactive balance / calculation riddle with -30s penalty).
  - Chamber 3: The Applied Crisis (Scenario simulation with AI Teacher hints).
  - Chamber 4: The Khata Proof Vault Lock (Offline physical notebook photo upload + simulated & live Gemini AI Vision Grader analysis).
- [x] Implement door unlock audio/visual micro-interactions and timer countdowns.
- [x] Build the Post-Escape Debrief: XP earnings, streak increase, syllabus completion increment, and Free Fire-style Scholar Card download.
- [x] Build "Snap or Upload to Escape" engine: upload custom PDF or textbook photo and generate dynamic 4-chamber escape rooms.

---

## Phase 4: Role-Specific Dashboards
- [x] Student Dashboard (`/app`):
  - Top Flex Banner with rank tier badge, streak, XP, and syllabus meter.
  - Class syllabus navigation grid with chapter unlock states.
  - Analytics & Weak-Spot drill launcher.
  - Friends & Leaderboard drawer with multiplayer invite buttons.
- [x] Institution & Teacher Command Dashboard (`/app/institution`):
  - All-Class syllabus explorer and custom Escape Mission generator.
  - Batch management (join codes, student enrollment).
  - Student performance matrix with real handwritten khata photo inspector.
  - Report export functionality.
- [x] Super Admin CMS (`/admin`):
  - Enforced Google Auth check (`contactsandipta@gmail.com`) with judge demo bypass.
  - Curriculum editor (Classes 1-12, subjects, chapters, topics).
  - User governance and moderation tools.
  - AI telemetry dashboard (latency, cache hit rate, token usage, safety).

---

## Phase 5: Multiplayer & Social Lobby
- [x] Build multiplayer room lobby (`/app/multiplayer`):
  - 6-digit room code generation and joining.
  - 1v1 Speed-Scape Race mode with live dual progress bars.
  - Co-Op Squad Mode simulation.

---

## Phase 6: Mandatory Congress Evaluation Routes (Section 10.8)
- [x] Route 1: `/app` (Main user application with student/teacher switches).
- [x] Route 2: `/demo-user` (One-click instant login as `@tanvir_09`).
- [x] Route 3: `/demo-admin` (One-click instant admin access as Sandipta).
- [x] Route 4: `/admin` (Super Admin portal with security guards).
- [x] Route 5: `/data` (Data & Knowledge Architecture page).
- [x] Route 6: `/security` (Security, Privacy & Data Sovereignty page).
- [x] Route 7: `/architecture` (Interactive Multi-Agent System Architecture diagram).
- [x] Route 8: `/presentation` (Executive Product Presentation page).
- [x] Route 9: `/pitchdeck` (Interactive 10-slide YC-style investor deck).
- [x] Route 10: `/audit` (Automated System Audit Report page with live audit runner).

---

## Phase 7: Anti-Slop Verification & Final Polish
- [x] Scan entire codebase to ensure zero em-dashes (`-`) exist anywhere.
- [x] Verify zero generic AI emojis exist in headings and buttons (use `lucide-react` icons).
- [x] Confirm mobile, tablet, and desktop responsiveness.
- [x] Validate both Bengali (`bn`) and English (`en`) translations across every route.
- [x] Verify build compilation and production deployment readiness (All 19 routes statically compiled with 0 errors).
