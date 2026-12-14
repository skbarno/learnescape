# Learnescape Built MCP (Model Context Protocol) Servers
**Product Name:** Learnescape | **Target Domain:** learnescape.com  
**Architect:** Sandipta Karmakar Barno  
**Track:** LearnSphere AI (AI Teacher), International AI Builders Congress 2026  

---

## Overview
Learnescape engineered and built **5 custom Model Context Protocol (MCP) servers** using TypeScript and the official `@modelcontextprotocol/sdk`. These servers decouple the multi-agent AI Teacher, multimodal vision grading, curriculum vector knowledge, gamification telemetry, and institutional batch management from the web client, allowing any autonomous agent or LLM client to run educational escape rooms.

---

## 1. `learnescape-vision-evaluator-mcp`
* **Server Name:** `learnescape-vision-evaluator-mcp`
* **Transport:** `stdio` (and HTTP/SSE)
* **Language / SDK:** `TypeScript (Node.js) / @modelcontextprotocol/sdk`
* **Total Endpoints / Tools:** `4`
* **Purpose:** Exposes multimodal computer vision and OCR verification pipelines specifically for physical handwritten notebook (khata) grading, formula recognition, and step-by-step mathematical proof verification for Chamber 4 vault unlocks. Built to allow any LLM or AI Teacher agent to grade student paper submissions securely with zero prompt-injection risk.
* **Tools / Endpoints:**
  1. `grade_khata_proof` - Evaluates an authentic handwritten student notebook photo against required mathematical derivation steps.
  2. `extract_bengali_handwriting` - Performs specialized Bengali script OCR on handwritten homework, normalizing conjuncts.
  3. `verify_derivation_sequence` - Validates the intermediate mathematical and physical derivation sequence line by line.
  4. `detect_diagram_labels` - Verifies handwritten labeled scientific diagrams (e.g., Lewis structures, ray diagrams).
* **Reused Across Multiple Projects / Clients:** `Yes`

---

## 2. `learnescape-nctb-curriculum-mcp`
* **Server Name:** `learnescape-nctb-curriculum-mcp`
* **Transport:** `stdio`
* **Language / SDK:** `TypeScript (Node.js) / @modelcontextprotocol/sdk`
* **Total Endpoints / Tools:** `5`
* **Purpose:** Provides a semantic, vector-indexed knowledge repository of official Bangladesh NCTB Class 1 to 12 national curricula (Physics, Chemistry, Biology, Higher Math, General Math, ICT, BGS, Bangla, English). Built so AI Teacher agents can ground puzzle generation in official learning outcomes and eliminate hallucinations.
* **Tools / Endpoints:**
  1. `get_class_syllabus` - Retrieves complete official NCTB subject and chapter outlines for Classes 1 to 12.
  2. `query_chapter_standards` - Retrieves specific learning objectives, core formulas, and key concepts for a textbook chapter.
  3. `search_curriculum_vectors` - Performs semantic cosine similarity search across PGVector textbook embeddings (768-dim).
  4. `get_bloom_taxonomy_rubric` - Returns Bloom Taxonomy cognitive breakdown for chapter challenge design.
  5. `validate_learning_outcomes` - Verifies whether a generated escape challenge satisfies NCTB national curricular requirements.
* **Reused Across Multiple Projects / Clients:** `Yes`

---

## 3. `learnescape-chamber-engine-mcp`
* **Server Name:** `learnescape-chamber-engine-mcp`
* **Transport:** `stdio`
* **Language / SDK:** `TypeScript (Node.js) / @modelcontextprotocol/sdk`
* **Total Endpoints / Tools:** `5`
* **Purpose:** Programmatically generates, balances, and orchestrates the 4-chamber sequential escape room scenarios (Recall, Analytical Conundrum, Applied Crisis Simulation, and Vault Lock). Built to decouple game mechanics, hint penalties, and timer dynamics from the core web frontend so agents can run automated educational escape rooms in any client.
* **Tools / Endpoints:**
  1. `generate_escape_room` - Generates a full 4-chamber escape scenario from curriculum topics or uploaded textbook files.
  2. `verify_chamber_lock` - Validates student decryption codes, formula answers, or simulated actions for Chambers 1, 2, or 3.
  3. `calculate_penalty_cooldown` - Applies high-stakes timer deduction (-30s) and lock cooldown for incorrect attempts.
  4. `generate_pedagogical_hint` - Generates a Socratic clue from the AI Teacher without giving away direct answers (-50 XP).
  5. `export_room_manifest` - Exports the full cryptographic JSON manifest of an escape room for cross-client sync.
* **Reused Across Multiple Projects / Clients:** `Yes`

---

## 4. `learnescape-scholar-telemetry-mcp`
* **Server Name:** `learnescape-scholar-telemetry-mcp`
* **Transport:** `stdio`
* **Language / SDK:** `TypeScript (Node.js) / @modelcontextprotocol/sdk`
* **Total Endpoints / Tools:** `4`
* **Purpose:** Manages learner state, Free Fire-style rank tier calculations (Bronze Explorer to Grandmaster), syllabus completion metrics, daily streaks, XP reward transactions, and AI diagnostic weak-spot tracking. Built to provide ethical gamification data directly to AI agents during live tutoring.
* **Tools / Endpoints:**
  1. `get_scholar_profile` - Retrieves complete gamer/scholar identity by handle, including rank tier, streak, and syllabus meter.
  2. `update_mastery_meter` - Mathematically recalculates syllabus mastery percentage based on verified escaped chapters.
  3. `award_escape_xp` - Awards verified XP points, evaluates rank tier upgrades (Bronze to Grandmaster), and increments streak.
  4. `diagnose_weak_spots` - Analyzes chamber friction logs to identify specific conceptual misconceptions and outputs drill targets.
* **Reused Across Multiple Projects / Clients:** `Yes`

---

## 5. `learnescape-classroom-sync-mcp`
* **Server Name:** `learnescape-classroom-sync-mcp`
* **Transport:** `stdio`
* **Language / SDK:** `TypeScript (Node.js) / @modelcontextprotocol/sdk`
* **Total Endpoints / Tools:** `4`
* **Purpose:** Bridges educational institutions, teacher command centers, and multi-student batches. Enables AI agents to assign chapter escape missions as homework, collect real-time student completion matrices, aggregate class-wide conceptual misconceptions, and export grading reports.
* **Tools / Endpoints:**
  1. `create_batch_session` - Creates an institutional classroom section with a unique 6-character student join code.
  2. `assign_escape_homework` - Assigns a specific chapter escape mission as mandatory homework with a submission deadline.
  3. `get_batch_performance_matrix` - Retrieves real-time student completion indicators, escape durations, and khata OCR scores.
  4. `export_institutional_report` - Generates exportable CSV/JSON analytics summarizing class mastery, concept accuracy, and attendance.
* **Reused Across Multiple Projects / Clients:** `Yes`
