# Product Requirements Document (PRD)
## Learnescape - AI-Native Gamified EdTech SaaS
**Target Domain:** learnescape.com  
**Developed by:** Sandipta Karmakar Barno  
**Track:** LearnSphere AI (AI Teacher), International AI Builders Congress 2026  

---

## 1. Executive Summary & Vision
Learnescape transforms passive textbook memorization into high-stakes, collaborative, and pedagogy-driven Escape Rooms. Rooted in the Bangladesh NCTB national curriculum (Classes 1-12) as well as global English medium and higher-education syllabi, Learnescape engages students through an AI Teacher engine. 

Instead of reading static PDFs or listening to monotonous lectures, learners are placed inside thematic virtual escape chambers (such as a Locked Chemistry Lab, Ancient Bengal Archive, or Orbital Mechanics Station). To unlock each sequential door, students must master foundational concepts, solve multi-step analytical puzzles, and submit physical handwritten workings (`khata`) verified in real time by an AI Vision Grader.

---

## 2. Target Personas & Stakeholders

### Persona A: The Bangladeshi School Student (Class 6-12)
- **Profile:** Tanvir, Class 10 SSC Candidate in Dhaka. Enjoys mobile gaming (Free Fire, Battle Royales) and feels bored by rote memorization.
- **Pain Point:** Coaching centers charge high fees for repetitive question drilling; online video lectures are one-way and easy to zone out from.
- **Learnescape Solution:** Free Fire-style profile flexing, rank tiers (Bronze Explorer to Grandmaster), syllabus completion meters, and cooperative multiplayer escape missions with classmates.

### Persona B: The Self-Directed Learner / Higher Ed Student ("Others")
- **Profile:** Aysha, 2nd-year CSE student at a university in Bangladesh.
- **Pain Point:** Complex algorithmic or theoretical textbook chapters are dense and lack structured problem-solving benchmarks.
- **Learnescape Solution:** Upload custom PDFs, slide decks, or textbook snapshots; AI automatically parses them into 4 progressive escape chambers with handwritten logic locks.

### Persona C: The School Teacher / Coaching Instructor
- **Profile:** Master Rafiqul Islam, Senior Physics Teacher at a top college.
- **Pain Point:** Cannot verify if students do their own offline homework or simply copy answers from peer groups or LLM chats.
- **Learnescape Solution:** Creates batches, assigns chapter escape rooms with deadlines, and inspects real-time student performance matrices with authentic handwritten khata submission photos.

### Persona D: The Congress Evaluation Judge / System Auditor
- **Profile:** Technical and pedagogical evaluator at the International AI Builders Congress 2026.
- **Need:** Instant friction-free verification of live routes (`/demo-user`, `/demo-admin`, `/admin`, `/data`, `/security`, `/architecture`, `/presentation`, `/pitchdeck`, `/audit`).

---

## 3. Problem Statement & Market Opportunity
- **37M+ Bangladeshi Students:** The NCTB primary, secondary, and higher secondary ecosystem represents over 37 million students navigating high-stakes national exams (PEC, JSC, SSC, HSC).
- **The "Digital Homework" Crisis:** Modern generative AI lets students copy answers instantly. Passive multiple-choice tests test surface recognition rather than true conceptual understanding.
- **The Solution:** Active physical recall coupled with multimodal vision verification and game theory mechanics.

---

## 4. Core Features & Capabilities

### 4.1 Dual-Role Authentication & Onboarding
- Student (`student`) and Institution / Teacher (`teacher`) onboarding.
- Unique handle creation (`@handle`) with live validation for social leaderboard, profile sharing, and multiplayer invites.
- Academic level configuration: Class 1 to Class 12 (Bangla Medium NCTB, English Version, English Medium Cambridge/Edexcel) or "Others / Higher Ed / Self-Learner".
- Seamless demo logins (`/demo-user` and `/demo-admin`).

### 4.2 Curriculum Management System (CMS)
- Pre-populated Class 1-12 NCTB and standard subjects (Physics, Chemistry, Biology, Mathematics, ICT, General Science, Bangladesh & Global Studies, English, Bangla).
- Chapter and topic breakdown with associated learning objectives, reference text, and sample challenge banks.
- Accessible to teachers and restricted Super Admin (`contactsandipta@gmail.com`).

### 4.3 Multimodal Content Ingestion ("Snap or Upload to Escape")
- Dual ingestion modes: preloaded syllabus explorer or instant user file upload (PDF or JPG/PNG image).
- Multi-Agent AI orchestration parses raw content into structured concepts, key formulas, potential misconceptions, and challenge tiers.

### 4.4 The 4-Chamber Escape Room Engine
1. **Chamber 1: Conceptual Reconnaissance (Recall & Terminology):** Time-constrained deciphering of core definitions, symbols, and foundational laws.
2. **Chamber 2: The Analytical Conundrum (Interactive Puzzle):** Logic gates, formula balancing, diagram matching, or quantitative calculations.
3. **Chamber 3: The Applied Crisis (Scenario Simulation):** A real-world engineering or scientific malfunction that requires synthesizing multiple chapter concepts to stabilize.
4. **Chamber 4: The Khata Proof (Physical Handwritten Verification):** The vault lock. The student must write their derivation, solve a multi-step proof, or draw a labeled diagram on physical paper, photograph it, and receive real-time verification from the AI Vision Grader.

### 4.5 Progression, Gamification & Multiplayer
- **Rank Tiers:** Bronze Explorer, Silver Scholar, Gold Tactician, Platinum Master, Grandmaster.
- **Syllabus Mastery Meter:** Real mathematical tracking of syllabus percentage completed.
- **Social Lobby:** Realtime 6-digit room codes for 1v1 Speed-Scape Races and Co-Op Squad Escapes.

---

## 5. Success Metrics & Key Performance Indicators (KPIs)
- **Active Engagement Time:** Average escape session time of 15 to 25 minutes with over 85% completion rate.
- **Real Conceptual Retention:** Over 40% reduction in repeat errors on subsequent concept locks.
- **Khata Verification Accuracy:** Over 94% precision on Bengali and English mathematical and diagrammatic handwritten proofs.
- **System Cost Optimization:** Over 85% reduction in LLM inference costs via PGVector similarity caching and deterministic puzzle templates.
