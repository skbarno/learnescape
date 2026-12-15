# Agent Memory & Persistent Architectural Ledger
## Learnescape - AI-Native Gamified EdTech SaaS
**Target Domain:** learnescape.com  
**Developed by:** Sandipta Karmakar Barno  
**Track:** LearnSphere AI (AI Teacher), International AI Builders Congress 2026  

---

## 1. Project Identity & Key Attributes
- **Product Name:** Learnescape
- **Target Domain:** learnescape.com
- **Lead Architect & Developer:** Sandipta Karmakar Barno
- **Super Admin Email:** `contactsandipta@gmail.com`
- **Competition Track:** LearnSphere AI (AI Teacher), International AI Builders Congress 2026

---

## 2. Strict Design Tokens (Verified)
- Primary Deep Sage: `#659287`
- Secondary Meadow Mint: `#88BDA4`
- Soft Sage Tint: `#B1D3B9`
- Light Botanical Mist: `#E6F2DD`
- Pure White Surface: `#FFFFFF`
- Deep Forest Slate (Primary Text): `#162622`
- Muted Pine (Secondary Text): `#435E57`
- Off-White (Button Text on Deep Sage): `#F4F9F1`
- Dark Mode Canvas: `#0E1916`
- Dark Mode Card Surface: `#162622`
- English Font: `'Poppins', sans-serif`
- Bengali Font: `'Hind Siliguri', sans-serif`

---

## 3. Model Context Protocol (MCP) Registry (5 Servers Built)
1. **`learnescape-vision-evaluator-mcp` (4 tools):** `grade_khata_proof`, `extract_bengali_handwriting`, `verify_derivation_sequence`, `detect_diagram_labels`.
2. **`learnescape-nctb-curriculum-mcp` (5 tools):** `get_class_syllabus`, `query_chapter_standards`, `search_curriculum_vectors`, `get_bloom_taxonomy_rubric`, `validate_learning_outcomes`.
3. **`learnescape-chamber-engine-mcp` (5 tools):** `generate_escape_room`, `verify_chamber_lock`, `calculate_penalty_cooldown`, `generate_pedagogical_hint`, `export_room_manifest`.
4. **`learnescape-scholar-telemetry-mcp` (4 tools):** `get_scholar_profile`, `update_mastery_meter`, `award_escape_xp`, `diagnose_weak_spots`.
5. **`learnescape-classroom-sync-mcp` (4 tools):** `create_batch_session`, `assign_escape_homework`, `get_batch_performance_matrix`, `export_institutional_report`.

---

## 4. Strict Anti-Slop Ledger (Verified Clean)
- Em-dash scan: 0 occurrences of em-dash (`\u2014`) or en-dash (`\u2013`) across the entire repository.
- AI Emoji scan: 0 generic emojis in buttons, headings, or badge elements. Exclusively utilizing thin-stroke `lucide-react` vector icons.
- Professional, authoritative educational product voice tailored for Bangladeshi learners, educators, and international Congress evaluators.

---

## 5. Default Seed Profiles & Demo Entities
- **Student Demo Account:**
  - Username: `@tanvir_09`
  - Name: Tanvir Ahmed
  - Level: Class 10 (NCTB Bangla Version)
  - Rank Tier: Gold Tactician (Level 18)
  - Syllabus Completion: 68%
  - Streak: 14 Days
  - XP: 4,850 XP
- **Teacher Demo Account:**
  - Name: Master Rafiqul Islam
  - Institution: Motijheel Ideal School & College
  - Classes: Class 9, Class 10
  - Active Batch: "Class 10 Science - Section B" (Join Code: `SC10B`)
- **Super Admin Account:**
  - Email: `contactsandipta@gmail.com`
  - Name: Sandipta Karmakar Barno
  - Access: Full CMS, System Telemetry, Global User Moderation

---

## 6. Verified Routes Registry (Section 10.8 Evaluation)
1. `/app` - Dual-role application core (Student & Teacher view toggles, curriculum syllabus explorer).
2. `/demo-user` - One-click instant login as Class 10 student Tanvir Ahmed (`@tanvir_09`).
3. `/demo-admin` - One-click instant session as Super Admin Sandipta (`contactsandipta@gmail.com`).
4. `/admin` - Super Admin CMS with Google OAuth restriction and live telemetry controls.
5. `/data` - In-depth data architecture, NCTB ingestion pipeline, PGVector, and 85% cache layer.
6. `/security` - Row-Level Security (RLS), minor safety, encrypted khata storage, Bangladesh sovereignty.
7. `/architecture` - Interactive 4-agent orchestration pipeline and 5 custom built MCP servers showcase.
8. `/presentation` - Executive product presentation on the 37M+ Bangladesh student market and Learnescape impact.
9. `/pitchdeck` - 10-slide keyboard-navigable YC investor pitch deck.
10. `/audit` - Functional live global system audit runner and official report exporter.

---

## 7. Build & Production Compilation Status
- **AI Teacher Adaptive Studio (`/app/tutor`, Dec 2026):**
  - Built 5 full LearnSphere AI Teacher modules in `src/components/tutor/` + `src/lib/ai-teacher-engine.ts` + `src/lib/rag-knowledge-base.ts`:
    1. Bloom's Taxonomy Adaptive RAG Tutor (`BloomAdaptiveTutor.tsx`) adjusting difficulty using response latency & accuracy + Pre-Test vs Post-Test measurable score improvement tracker + UCI ML Student Performance risk scoring.
    2. Visual Handwritten Math Analyzer (`VisualMathAnalyzer.tsx`) inspecting student derivation steps line-by-line.
    3. Personality-Driven ESL Code-Switching Voice Agent (`BilingualVoiceTutor.tsx`) with Web Speech API + Common Voice cadence tuning.
    4. Flipped Classroom Socratic Dialogue (`SocraticTutor.tsx`) assessing reasoning without MCQs.
    5. Career-Integrated Micro-Learning Path Generator (`CareerPathGenerator.tsx`) mapping job descriptions to OpenStax, Khan Academy & live ArXiv API readings.
- **3D Character Hero Stage & shadcn/ui System:**
  - Rigged Mixamo GLB heroes (`Soldier.glb`, `Xbot.glb`, `Michelle.glb`) with shared animations, HDRI reflections, soft shadows, and `shadcn/ui` components.
- Production hosting target: `https://learnescape.web.app` (Firebase Hosting `out/` static export).
- Public repository: `https://github.com/skbarno/learnescape`.
