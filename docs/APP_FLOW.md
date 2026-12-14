# Application Flow & Navigation Map
## Learnescape - AI-Native Gamified EdTech SaaS
**Target Domain:** learnescape.com  
**Developed by:** Sandipta Karmakar Barno  
**Track:** LearnSphere AI (AI Teacher), International AI Builders Congress 2026  

---

## 1. Global Navigation Architecture

```
[Public Landing Page: /]
   ├── [Language Toggle: বাংলা / EN] (Persistent across all views)
   ├── [Theme Toggle: Light / Dark]
   ├── [Congress Hub Navigation] (Direct links to all 10 Congress Evaluation Routes)
   ├── [Sign Up / Login: /signup, /login]
   ├── [One-Click Demo User: /demo-user] -> Routes immediately to /app as @tanvir_09
   └── [One-Click Demo Admin: /demo-admin] -> Routes immediately to /admin as Sandipta
```

---

## 2. User Onboarding Flow

```
[Landing / Auth Entry]
        │
        �-�
[Role Selector Card]
  ├── Option 1: Student / Learner (`student`)
  │      │
  │      �-�
  │  [Student Onboarding Form]
  │    - Unique Handle: @username (validated in realtime)
  │    - Full Name
  │    - Institution / School Name
  │    - Academic Level: Class 1 to 12 (NCTB / English Version / English Medium) OR Others / Higher Ed
  │      │
  │      �-�
  │  [Redirect to /app (Student Dashboard)]
  │
  └── Option 2: Institution / Teacher (`teacher`)
         │
         �-�
     [Teacher Onboarding Form]
       - Institution / Coaching Name
       - Teacher Name
       - Subjects Taught
       - Classes Managed (Classes 1-12)
         │
         �-�
     [Redirect to /app/institution (Teacher Command Dashboard)]
```

---

## 3. Core Escape Room Game Loop

```
[Student Dashboard / Class Syllabus Grid]
   │  (Select Chapter OR Click "Upload PDF / Image to Scape")
   │
   �-�
[Escape Room Briefing & Room Setup]
   ├── Mode: Solo Speedrun vs. 1v1 Race vs. Co-Op Squad
   ├── Audio / Ambiance Level (Sub-bass drone, mechanical ticks)
   │
   �-�
[Chamber 1: Conceptual Reconnaissance]
   - Objective: Recall definitions, match symbols, unlock primary door
   - Time Limit: 3 to 5 minutes
   - Success -> Door Opens with animation -> Proceed to Chamber 2
   │
   �-�
[Chamber 2: Analytical Conundrum]
   - Objective: Equation balancing, circuit logic, or calculation riddle
   - Penalty: Wrong answer deducts 30 seconds
   - Success -> Chamber Decontaminates -> Proceed to Chamber 3
   │
   �-�
[Chamber 3: Applied Crisis Simulation]
   - Objective: Stabilize anomalous system by applying chapter laws
   - AI Teacher hint available (costs 50 XP)
   - Success -> Final Vault Door Exposed -> Proceed to Chamber 4
   │
   �-�
[Chamber 4: The Khata Proof Vault Lock]
   - Objective: Solve required derivation on paper notebook (`khata`)
   - Action: Upload notebook photo or capture via webcam
   - AI Vision Grader: Realtime analysis of handwriting and logic
   - Verification: Confirmed -> Vault Door Unlocks!
   │
   �-�
[Escape Debrief & Rewards Screen]
   - Escape Time & Speed Record
   - XP Earned & Daily Streak Increment
   - Syllabus Mastery Percentage Update
   - Weak Spot Analysis & Targeted Drill Suggestion
   - Shareable Free Fire-style Scholar Card download / link
```

---

## 4. Teacher & Institution Workflow

```
[/app/institution]
   ├── All-Classroom Syllabus Library (Classes 1 to 12)
   ├── Instant Custom Escape Generator (Upload textbook page or worksheet PDF)
   ├── Classroom / Batch Manager
   │    - Create Batch (e.g., "Class 10 Science - Section B")
   │    - Generate 6-Character Join Code
   │    - Assign Escape Room Mission + Homework Deadline
   └── Live Student Performance Matrix
        - Realtime student completion indicators
        - Time spent per chamber
        - Inspection gallery of student handwritten khata uploads
        - CSV / PDF grade report export
```

---

## 5. Super Admin Workflow

```
[/admin] (Restricted to contactsandipta@gmail.com / /demo-admin)
   ├── Curriculum & Syllabus CMS
   │    - Add / Edit / Reorder Classes (1 to 12), Subjects, Chapters, Topics
   │    - Upload official reference notes and textbook excerpts
   ├── User Governance
   │    - Filter students, teachers, institutions
   │    - Ban / Verify accounts
   └── AI Telemetry & Infrastructure Controls
        - Gemini Vision latency monitoring
        - Semantic vector cache hit rates (target: >85%)
        - Token usage & cost attribution
        - Content safety guardrails status
```

---

## 6. Congress Evaluation Routes Map (Section 10.8)
- `/app` -> Core dual-role application
- `/demo-user` -> Frictionless login as Class 10 student Tanvir
- `/demo-admin` -> Frictionless login as Super Admin Sandipta
- `/admin` -> Protected admin portal with Google OAuth & demo bypass
- `/data` -> Data lineage, NCTB ingestion, OCR pipeline, PGVector cache
- `/security` -> Supabase RLS, encryption, minor safety, Bangladesh data sovereignty
- `/architecture` -> Multi-agent interactive system architecture
- `/presentation` -> Executive product vision, problem, solution, metrics
- `/pitchdeck` -> 10-slide keyboard-driven YC-style investor deck
- `/audit` -> Interactive global audit dashboard with exportable compliance report
