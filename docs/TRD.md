# Technical Requirements Document (TRD)
## Learnescape - AI-Native Gamified EdTech SaaS
**Target Domain:** learnescape.com  
**Developed by:** Sandipta Karmakar Barno  
**Track:** LearnSphere AI (AI Teacher), International AI Builders Congress 2026  

---

## 1. System Architecture Overview
Learnescape is engineered with a modern, high-throughput, edge-ready architecture designed to run seamlessly in Bangladesh and globally:
- **Framework:** Next.js 15 / React 19 (App Router) with TypeScript.
- **Styling & UI:** Tailwind CSS, Lucide React (clean vector icons), Framer Motion for micro-interactions and door unlocking transitions.
- **Data & Realtime Layer:** Supabase / PostgreSQL with PGVector for semantic syllabus retrieval, Row-Level Security (RLS) for data protection, and WebSocket Realtime channels for multiplayer rooms.
- **AI & Multimodal Engine:** Google Gemini 2.0 Flash / Pro multimodal APIs for OCR, syllabus breakdown, adaptive hint generation, and handwritten khata evaluation.
- **Protocol Layer (MCP):** 5 custom built Model Context Protocol servers decoupling vision grading, NCTB curriculum vectors, chamber game generation, scholar telemetry, and classroom sync.
- **Caching & Efficiency:** In-memory LRU and vector semantic cache reducing repeat LLM token expenditure by up to 85%.

---

## 2. Frontend Specifications

### 2.1 Routing Structure
- Root Landing: `/` (high-conversion, animated Congress overview, feature previews).
- Authentication: `/login`, `/signup`, `/onboarding`.
- Application Core:
  - `/app` (Student Dashboard / Classroom Syllabus explorer).
  - `/app/institution` (Teacher & Coaching Command Dashboard).
  - `/app/escape/[id]` (Multi-Chamber Escape Room Game Engine).
  - `/app/multiplayer` (Lobby, 1v1 Race, Co-Op Room).
  - `/app/profile/[username]` (Shareable Free Fire-style Scholar Card).
- Super Admin: `/admin` (enforcing Google OAuth `contactsandipta@gmail.com`).
- One-Click Congress Verification Routes:
  - `/demo-user` (Instant login as Class 10 Student `@tanvir_09`).
  - `/demo-admin` (Instant admin portal access).
  - `/data` (Data & Knowledge Architecture).
  - `/security` (Security, Privacy & Data Sovereignty).
  - `/architecture` (Interactive Multi-Agent System Architecture).
  - `/presentation` (Interactive Executive Product Showcase).
  - `/pitchdeck` (10-Slide YC Investor Deck with keyboard navigation).
  - `/audit` (Automated System Audit & Compliance Exporter).

### 2.2 Typography & Localization
- **Bangla Font:** `Hind Siliguri`, loaded via Google Fonts. Dynamically activated when language is set to `bn`.
- **English Font:** `Poppins`, loaded via Google Fonts for clean modern typography.
- **Localization Provider:** React Context providing instant switching between English (`en`) and Bengali (`bn`) with zero page reloads.

---

## 3. Multi-Agent AI Pipeline

```
[User Input: Chapter Selection OR PDF/Photo Upload]
                       │
                       ▼
             [Vision & OCR Agent]
     (Extracts Bangla/EN text, formulas, diagrams)
                       │
                       ▼
          [Pedagogy & Curriculum Agent]
  (Checks against NCTB Class 1-12 curriculum & standards)
                       │
                       ▼
        [Escape Room Architect Agent]
  (Generates 4 thematic chambers with progressive locks)
                       │
         ┌─────────────┴─────────────┐
         ▼                           ▼
[Chambers 1-3: Concepts & Math]   [Chamber 4: Khata Proof Lock]
                                             │
                                             ▼
                                  [AI Vision Grader Agent]
                                  (Verifies handwritten photo)
```

---

## 4. Model Context Protocol (MCP) Architecture (5 Built Servers)

Learnescape implements 5 dedicated MCP servers using `@modelcontextprotocol/sdk`:
1. **`learnescape-vision-evaluator-mcp` (4 tools):** `grade_khata_proof`, `extract_bengali_handwriting`, `verify_derivation_sequence`, `detect_diagram_labels`.
2. **`learnescape-nctb-curriculum-mcp` (5 tools):** `get_class_syllabus`, `query_chapter_standards`, `search_curriculum_vectors`, `get_bloom_taxonomy_rubric`, `validate_learning_outcomes`.
3. **`learnescape-chamber-engine-mcp` (5 tools):** `generate_escape_room`, `verify_chamber_lock`, `calculate_penalty_cooldown`, `generate_pedagogical_hint`, `export_room_manifest`.
4. **`learnescape-scholar-telemetry-mcp` (4 tools):** `get_scholar_profile`, `update_mastery_meter`, `award_escape_xp`, `diagnose_weak_spots`.
5. **`learnescape-classroom-sync-mcp` (4 tools):** `create_batch_session`, `assign_escape_homework`, `get_batch_performance_matrix`, `export_institutional_report`.

---

## 5. Performance & Reliability Standards
- Initial Page Load: Under 1.2s on standard 4G connections in Bangladesh.
- Realtime Multiplayer Latency: Under 150ms WebSocket roundtrip.
- Token Optimization: 85% cache hit rate on preloaded NCTB Class 1-12 topics.
- Security: Zero exposure of private API keys on client; strict CORS and RLS policies.
