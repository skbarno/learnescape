# Learnescape - Adaptive 3D AI Teacher & Chapter Escape Platform

> **"Turn any textbook chapter or student upload into a playable 3D escape mission powered by a curriculum-grounded, latency-aware bilingual AI Teacher."**

[![Live Deployment](https://img.shields.io/badge/Live%20App-learnescape.web.app-10b981?style=for-the-badge)](https://learnescape.web.app/)
[![Docs & Pitch Deck](https://img.shields.io/badge/Docs%20%26%20Pitch-learnescape.web.app%2Fdocs-0ea5e9?style=for-the-badge)](https://learnescape.web.app/docs)
[![90s Judge Demo](https://img.shields.io/badge/Zero%20Login%20Demo-%2Fdemo-f59e0b?style=for-the-badge)](https://learnescape.web.app/demo)
[![AIBC 2026 Track](https://img.shields.io/badge/AIBC%202026-Challenge%203.1%20AI%20Teacher-8b5cf6?style=for-the-badge)](https://learnescape.web.app/requirements)

**Event:** International AI Builders Congress 2026 - Competition 1: Team-Built Product  
**Track:** LearnSphere AI -> Challenge 3.1: **AI Teacher**  
**Team:** **Nexment Global** (Lead: **Sandipta Karmakar** - `contactsandipta@gmail.com`)  
**Repository:** [github.com/skbarno/learnescape](https://github.com/skbarno/learnescape)

---

## Quick Evaluator Discovery Links (Live on `learnescape.web.app`)

| Purpose | Live Route | What Evaluators Can Verify in 30 Seconds |
|---|---|---|
| **Public Product Home** | [https://learnescape.web.app/](https://learnescape.web.app/) | Class 1-12 + custom book framing, interactive KaTeX "Try It Now", live 3D escape showcase, Sathi Bangla voice test |
| **Docs Hub & YC Pitch Deck** | [https://learnescape.web.app/docs](https://learnescape.web.app/docs) | Full YC Pitch Deck, Modeled $100.1M ARR Scale Scenario, Team Nexment Global, inline SVG diagrams, Markdown/PDF/JSON export, Admin Schedule CMS |
| **Zero-Login 90s Judge Demo** | [https://learnescape.web.app/demo](https://learnescape.web.app/demo) | Live 4-quadrant Bloom x Latency engine (`3.5s` slip vs `14s` fluency cutoff), grounded RAG citations, `0.14` abstention gate, agent execution trace |
| **One-Click Student Workspace** | [https://learnescape.web.app/demo-user](https://learnescape.web.app/demo-user) | Student dashboard (`/app`), AI Tutor & Pre/Post Form A->B (`/app/tutor`), PDF/Prompt-to-3D Builder (`/app/my-games`), Multiplayer Race (`/app/friends`), Science Lab 3D (`/app/escape/phy-c9-ch01`) |
| **Challenge 3.1 & FDE Matrix** | [https://learnescape.web.app/requirements](https://learnescape.web.app/requirements) | Line-by-line mapping from rubric requirements to deployed features, files, and tests |
| **System Architecture** | [https://learnescape.web.app/architecture](https://learnescape.web.app/architecture) | 9 single-responsibility AI agents, 4-quadrant policy math, Cloudflare Edge Worker proxy, 5 TypeScript MCP packages (`mcp/*`) |
| **Curriculum Data & RAG Lineage** | [https://learnescape.web.app/data](https://learnescape.web.app/data) | NCTB + OpenStax CC BY 4.0 + Student Uploads, Bijoy legacy PDF garbage detector + vision OCR, prerequisite knowledge graph, live vector search |
| **Commercial & Unicorn Case** | [https://learnescape.web.app/presentation](https://learnescape.web.app/presentation) | B2C / B2B / Publisher SDK pricing assumptions, FDE-G7 $100.1M ARR capacity scenario, competitor comparison matrix, team roster |
| **Responsible AI & Guardrails** | [https://learnescape.web.app/security](https://learnescape.web.app/security) | Interactive PII redaction & prompt-injection tester, `@username` minors safety, learner memory Export/Delete, EN/BN parity |
| **Live Diagnostics & Audit** | [https://learnescape.web.app/audit](https://learnescape.web.app/audit) | Runs real-time health, parity, RAG abstention, and simulation isolation verification in-browser |
| **Pilot Evidence & Analytics** | [https://learnescape.web.app/pilot-evidence](https://learnescape.web.app/pilot-evidence) | Separates founder-reported 40-user adoption metrics (`92.5%` engaged, `77.5%` lesson, `75%` pre+post, `85%` AI adaptive, `67.5%` returning) from live pseudonymous Firestore telemetry (`pilot_events`) & consent-gated feedback |
| **Pilot Validation Report** | [https://learnescape.web.app/pilot-evidence/report](https://learnescape.web.app/pilot-evidence/report) | Formal printable dossier with methodology, matched-score status disclosure, limitations, and PDF/CSV/JSON exports |
| **Teacher Validation Portal** | [https://learnescape.web.app/teacher-validation](https://learnescape.web.app/teacher-validation) | Privacy-safe public aggregate dashboard + 2-3 real teacher Content (`A-J`) & Live-Tested App (`13` criteria) validation, `ISS-...` audit trail, & re-validation |
| **AI Crawler / Bot Summaries** | [`/llms.txt`](https://learnescape.web.app/llms.txt) / [`/llms-full.txt`](https://learnescape.web.app/llms-full.txt) / [`/sitemap.xml`](https://learnescape.web.app/sitemap.xml) | Machine-readable structured index built specifically for automated Congress AI evaluation agents |

---

## Live Production Screenshots

| Documentation Hub & YC Pitch Deck (`/docs`) | System Architecture & Data Flow Diagrams | Modeled $100M Business Model & Team Grid |
|---|---|---|
| ![Live Docs Overview](docs/screens/congress-final/live-docs-top.png) | ![Live Docs SVG Diagrams](docs/screens/congress-final/live-docs-diagrams.png) | ![Live Business Model](docs/screens/congress-final/live-docs-business-model.png) |

---

## 1. System Architecture & Adaptive Flows (Visual Graphs)

### A. End-to-End Hybrid Edge & Multi-Agent Architecture

```mermaid
flowchart LR
    subgraph CLIENT["1. Static Edge Client (Next.js 15 + Three.js + KaTeX)"]
        UI["Public Home, /docs & Student /app/* Shell"]
        ARENA["3-World 3D Escape Rooms + Custom Station Tasks"]
        TTS["Sathi Bangla Voice UI (Pre-bundled WAV + Gemini TTS)"]
    end

    subgraph AGENTS["2. 9-Agent Deterministic & Pedagogical Core (src/lib/)"]
        GRD["GuardrailAgent\nPII Redact + Injection Defense"]
        RET["RetrieverAgent\nTF-IDF + Overlap RAG (0.14 Gate)"]
        DIF["DifficultyControllerAgent\n4-Quad Bloom x Latency"]
        PRG["ProgressAnalystAgent\nPre/Post Gain g & UCI Struggle Risk"]
    end

    subgraph WORKER["3. Cloudflare Edge Worker (GEMINI_API_KEY Secret Isolated)"]
        API["/ocr | /vision-grade | /tutor | /tts | /analyze-upload | /generate-game"]
        SEC["25 req/min IP Rate Limit + Daily Cap + 300s Cache"]
    end

    subgraph DATA_MCP["4. Data Layer & 5 MCP Packages (mcp/* - 22 Tools)"]
        RAG["NCTB Physics + OpenStax CC BY 4.0 + User Uploads"]
        FB["Firebase Auth + Firestore Live Multiplayer Sync"]
        MCP["vision-evaluator | nctb-curriculum | chamber-engine | scholar-telemetry | classroom-sync"]
    end

    CLIENT --> GRD --> RET --> DIF --> PRG
    GRD --> WORKER
    WORKER --> DATA_MCP
    CLIENT <--> FB
```

### B. 4-Quadrant Bloom's Taxonomy x Response-Latency Policy (`src/lib/ai-agents.ts`)

Unlike generic LLM chatbots that treat a 2-second impulsive guess the same as a 25-second conceptual struggle, Learnescape classifies every response using accuracy AND exact response timing (`slipLatencyMs = 3,500`, `fluencyLatencyMs = 14,000`):

```mermaid
flowchart TD
    A["Student Submits Answer + Response Latency (ms)"] --> B{"Correct?"}
    B -- Yes --> C{"Latency <= 14,000 ms?"}
    C -- Yes --> D["Quad 1: fast_correct\nBloom = min(6, current + 1)\nMastery +10% (Fluent Escalation)"]
    C -- No --> E["Quad 2: slow_correct\nBloom = hold\nMastery +5% (Stabilize Fluency)"]
    B -- No --> F{"Latency <= 3,500 ms?"}
    F -- Yes --> G["Quad 3: fast_wrong_slip\nBloom = hold | Tag: rapid_guess_slip\nReveal Targeted Hint (No Unfair Penalty)"]
    F -- No --> H["Quad 4: slow_wrong_gap\nBloom = max(1, current - 1)\nTrigger Re-Teach + Cited Textbook Excerpt"]
```

### C. Bijoy OCR Recovery, RAG Grounding & Dynamic PDF-to-3D Pipeline

```mermaid
flowchart LR
    PDF["Class 1-12 PDF / User Uploaded PDF or Photo"] --> BIJ["pdf-bijoy-detector.ts\nDetects Legacy Garbled Font Streams"]
    BIJ -- Clean Unicode --> CHUNK["Structured Chunking + Page Citations"]
    BIJ -- Garbled / Scanned --> OCR["Worker /ocr -> Gemini Vision\nUnicode Bangla + LaTeX Recovery"] --> CHUNK
    CHUNK --> IDX["Vector + Overlap Index (0.14 Abstention Gate)"]
    IDX --> GEN["Worker /analyze-upload + /generate-game"]
    GEN --> BLUE["Validated 5-Station 3D Escape Blueprint\n(MCQ + 4-Part CQ + Khata Vision + Interactive Puzzle)"]
    BLUE --> PLAY["Playable Immediately inside Three.js Arena\n(src/components/game3d/ScienceLabGame3D.tsx)"]
```

---

## 2. AIBC v4.0 Challenge 3.1 (`AI Teacher`) & FDE (`30 + 35 + 35`) Alignment

| Rubric Category | Exact Evaluation Criteria | Verified Code / Feature Implementation | Inspectable File / Live Route |
|---|---|---|---|
| **Challenge 3.1 - Impact** | Learning gains & inclusion | Equivalent **Form A (Pre-Test)** & **Form B (Post-Test)** computing normalized gain $g = (\text{post}-\text{pre})/(100-\text{pre})$, separated from simulated benchmark | [evaluation-harness.ts](src/lib/evaluation-harness.ts), `/app/tutor` |
| **Challenge 3.1 - Creativity** | Adaptive pedagogy & multilingual instruction | 4-quadrant Bloom x latency engine, 9 agents, Socratic 3-tier hints, bilingual code-switching, Sathi human-native Bangla TTS, instant PDF-to-3D escape worlds | [ai-agents.ts](src/lib/ai-agents.ts), [game-builder-pipeline.ts](src/lib/game-builder-pipeline.ts), [voice-guide.ts](src/lib/voice-guide.ts) |
| **Challenge 3.1 - Commercial** | Assessments, testing & institutional pricing | MCQ (`বহুপদী` & stem), 4-part Creative Questions (CQ `ক-ঘ`), handwritten Khata grading (`Vision` + `mathjs`), Vernier caliper sim, modeled BD & global pricing | [DocsHubView.tsx](src/components/docs/DocsHubView.tsx), [PresentationView.tsx](src/components/congress/PresentationView.tsx) |
| **Challenge 3.1 - Tech & Safety** | Curriculum, minors privacy, accessibility | `0.14` RAG abstention, `@username` public anonymity, under-13 consent notice, zero stranger chat, PII redaction, export/delete memory, 100% EN/BN parity | [SecurityView.tsx](src/components/congress/SecurityView.tsx), `scripts/run-eval.mjs` |
| **Challenge 3.1 - Demo Flow** | `Diagnosis -> Lesson -> Feedback -> Progress` | Full 90-second zero-login adaptive loop proving diagnosis -> cited question -> policy feedback -> updated mastery | `/demo`, `/demo-user` |
| **FDE-D (30 pts)** | Domain beneficiary, baseline gain, adoption route | Targets 37M+ Bangladesh Class 1-12 learners solving 50:1 teacher ratios + Bijoy legacy PDF recovery; extensible to any user-uploaded exam/book | [nctb-physics-2026.ts](src/lib/nctb-physics-2026.ts), [MyGamesView.tsx](src/components/student/MyGamesView.tsx) |
| **FDE-A (35 pts)** | Multi-agent orchestration, Edge key security, MCPs | 9 single-responsibility agents + Cloudflare Edge proxy (secret key never shipped in client bundle) + 5 TypeScript MCP servers (22 tools) | [worker.js](cloudflare/worker.js), [`mcp/`](mcp/README.md) |
| **FDE-G (35 pts)** | Governance, bilingual equity & $100M scale readiness | Full auditability (`Why this question?`, trace drawer), strict separation of live vs modeled data, `$100.1M` ARR mathematical capacity breakdown | [docs-cms.ts](src/lib/docs-cms.ts), `/docs#business-model` |

---

## 3. Core Architecture Details

### A. 9 Single-Responsibility AI Agents (`src/lib/ai-agents.ts`)

1. **`GuardrailAgent`**: Strips email/phone PII before model calls and blocks prompt-injection payloads (`ignore previous instructions`, `reveal system prompt`, etc.).
2. **`ProfilerAgent`**: Runs a 4-probe adaptive diagnostic building an inspectable learner state (grade, language, per-topic mastery, Bloom tier, latency profile, misconception tags).
3. **`RetrieverAgent`**: Executes TF-IDF + keyword overlap re-ranking over curriculum indexes; strictly enforces a **`0.14` similarity abstention gate** so off-topic queries never fabricate citations.
4. **`DifficultyControllerAgent`**: Applies the 4-quadrant Accuracy x Latency decision policy after every response.
5. **`QuestionGeneratorAgent`**: Selects target Bloom + topic prompts with bilingual parity and attaches a plain-language `"Why this question?"` rationale.
6. **`SocraticTutorAgent`**: Guides students through a 3-tier progressive hint ladder, scoring conceptual mastery rather than leaking direct answers.
7. **`HandwritingReviewerAgent`**: Evaluates uploaded Khata notebook steps via Cloudflare Worker Gemini Vision (`/vision-grade`) paired with deterministic `mathjs` rubric verification.
8. **`LanguageCoachAgent`**: Generates Bangla/English code-switched explanations paired with human-native Sathi TTS (`/tts` + static WAV + speech fallback).
9. **`ProgressAnalystAgent`**: Aggregates Pre/Post normalized gain $g$, time-on-task fluency reduction, UCI struggle heuristics, and institutional CSV exports.

### B. 5 Custom Model Context Protocol (MCP) Servers (`mcp/`)

All 5 packages live under [`mcp/`](mcp/README.md) using `@modelcontextprotocol/sdk` (**22 tools total**):

| Package | MCP Server Name | Tool Count | Exported Tool Contracts |
|---|---|---|---|
| `mcp/vision-evaluator` | `learnescape-vision-evaluator-mcp` | 4 | `grade_khata_proof`, `extract_bengali_handwriting`, `verify_derivation_sequence`, `score_rubric` |
| `mcp/nctb-curriculum` | `learnescape-nctb-curriculum-mcp` | 5 | `get_class_syllabus`, `query_chapter_standards`, `search_curriculum_vectors`, `cite_page`, `check_prerequisite` |
| `mcp/chamber-engine` | `learnescape-chamber-engine-mcp` | 5 | `generate_escape_room`, `verify_chamber_lock`, `generate_pedagogical_hint`, `assign_station`, `unlock_vault` |
| `mcp/scholar-telemetry` | `learnescape-scholar-telemetry-mcp` | 4 | `get_scholar_profile`, `update_mastery_meter`, `award_escape_xp`, `compute_normalized_gain` |
| `mcp/classroom-sync` | `learnescape-classroom-sync-mcp` | 4 | `create_cohort_session`, `assign_escape_homework`, `flag_at_risk_learner`, `export_institutional_report` |

*(Note on Role Governance: While `mcp/classroom-sync` exposes institutional cohort tool contracts for enterprise/publisher integrations, the web UI cleanly scopes runtime roles to `student` and `admin` without extraneous batch clutter.)*

### C. Cloudflare Edge Worker API (`cloudflare/worker.js`)

Deployed at `https://learnescape-gemini-proxy.nexmentglobal.workers.dev` with `GEMINI_API_KEY` stored solely as a Cloudflare secret (never bundled in frontend JavaScript):

- `GET /health` & `GET /models`: Edge health telemetry and verified stable Gemini model chain.
- `POST /ocr`: Extracts clean Unicode Bangla + LaTeX math from textbook/PDF page scans.
- `POST /vision-grade`: Grades handwritten Khata math photos step-by-step against rubrics.
- `POST /tutor`: Synthesizes grounded curriculum hints & explanations.
- `POST /tts`: Streams human-native Gemini Bangla audio for Sathi voice guidance.
- `POST /analyze-upload` & `POST /generate-game`: Analyzes uploaded books/notes and builds validated 5-station 3D escape blueprints.
- Security controls: CORS origin allowlisting (`learnescape.web.app` + `localhost`), per-IP (`25/min`) and daily cap throttling, 300s response caching, payload size validation, and client PII scrubbing.

---

## 4. Modeled Business Model & FDE-G7 `$100M` ARR Scale Scenario

> **Honesty Disclosure:** Learnescape is currently a **pre-revenue functional competition build**. No revenue, sales contracts, or paid enterprise pilots are claimed below. Every financial figure is explicitly modeled as a planning assumption for commercial viability (`Challenge 3.1` & `FDE-G7`).

### 3-Engine Commercial Architecture

| Revenue Engine | Target Segment | Bangladesh Assumed Pricing | Global Assumed Pricing | Value Proposition |
|---|---|---|---|---|
| **B2C Freemium Membership** | Class 1-12 Students & Exam Preppers | Free diagnostic + Ch.1 Escape -> **~199 BDT / mo** (`~$1.75`) | **$6.99 / mo** (`$69 / yr`) | Unlimited custom PDF/photo-to-3D escape worlds, Khata photo grading, unlimited Bangla/English Sathi voice tutoring |
| **B2B Schools & Coaching Centers** | High Schools, Academies & Batches | **~60 BDT / student / mo** (`~$6.60 / yr`) | **$12 - $18 / student / yr** | Pre/Post normalized gain cohorts, CSV reports, parent summaries, UCI struggle triage |
| **B2B2C Exam Prep & Publisher MCP SDK** | IELTS/SAT/Admission & Publishers | Custom Exam / Prep Packs | **$12 - $19 / mo** or API License | White-label 3D escape + RAG MCP licensing for textbooks and standardized prep platforms |

### Mathematical Path to `$100.1M` Modeled Annual Revenue Capacity

* **Global & Regional B2C Pro:** `4.2M` paying learners @ `$15.00 / yr` blended ARPU = **`$63.0M` ARR**
* **Institutional K-12 & Coaching Seats:** `3.8M` licensed seats @ `$6.60 / seat / yr` = **`$25.1M` ARR**
* **Publisher MCP SDK & Standardized Exam Packs:** Institutional API + test-prep licensing = **`$12.0M` ARR**
* **Modeled Unit Economics:** Deterministic 4-quadrant routing + local vector cosine retrieval run at **`$0` LLM token cost**; 3-tier Flash-Lite/Flash fallback + 300s Cloudflare caching keeps variable AI COGS near **`~8% to ~14%` of B2C ARPU** (**`>80%` modeled gross margin**) on static CDN + scale-to-zero Workers.

---

## 5. Honest Verification & Current Build Boundaries

What is **verified by actual code & automated runs in this repository**:
1. **Production Static Build (`npm run build`):** Compiles cleanly into `out/` across 43 static routes with zero TypeScript errors (`npx tsc --noEmit`).
2. **KaTeX & Sanitizer Regression (`npm run test:math`):** Verifies `11` math/chemistry fixtures (`a^2+b^2=c^2`, fractions, integrals, vectors, `mhchem`) and `3` model-leak sanitizer checks.
3. **Evaluation Harness (`npm run eval`):** Confirms **`100%` bilingual EN/BN parity** across all `19` curated items and verifies all `9` agents + isolated 30-learner deterministic simulation (`+0.639` normalized gain delta over fixed Bloom 3 baseline).
4. **Playwright E2E Suite (`npm run test:e2e`):** Automates public `/` desktop + 390px mobile, removed teacher routes returning 404, 3D Science Lab walkthrough with 4-part CQ & variant retry, student tour & custom PDF-to-3D generation checks, `/docs` YC Pitch Deck + Business Model + SVG diagram + search + `/llms.txt`/`/sitemap.xml`, and two-browser live Firestore multiplayer sync.

**Known Honest Limitations (Clearly Disclosed):**
* Pre-built NCTB curriculum coverage currently showcases Secondary Physics & Chemistry flagship modules (`nctb-physics-2026`), while all other Class 1-12 & test-prep subjects are supported transparently via student PDF/photo upload -> 3D Escape Game generation or Admin curriculum ingestion (never faked with placeholder chapters).
* Real pilot cohort improvement numbers require external school/coaching pilot participants using the built-in join codes & CSV export after Congress Finals.
* Vision/LLM cloud calls require network reachability to Cloudflare Worker; offline or throttled environments honestly display a grounded local fallback notice without fabricating prose.

---

## 6. Local Setup & Verification Commands

```bash
# 1. Install dependencies
npm install

# 2. Typecheck, math sanitizer tests, and bilingual/simulation eval harness
npx tsc --noEmit
npm run test:math
npm run eval

# 3. Build static production export (outputs to out/)
npm run build

# 4. Run Playwright E2E smoke tests
npm run test:e2e
```

---

## 7. Team Nexment Global & Asset Attribution

| Name | Role | Track & Location | Contact |
|---|---|---|---|
| **Sandipta Karmakar** | Team Leader & Product Architect | Core Lead (Bangladesh) | `contactsandipta@gmail.com` |
| **Zawad Hossain** | Full-Stack Developer | Core Engineering (Bangladesh) | - |
| **TH Nirob** | NRB Collaborator & Technical Advisor | Virtual / NRB (Canada) | - |
| **Jannatul Fardaus Masuma** | Curriculum & Learning Research | Pedagogy & QA (Bangladesh) | - |
| **MD Mehedi Hasan Shihab** | Product Testing & Student UX | Quality & Field QA (Bangladesh) | - |
| **Tahir Islam** | Localization & Operations Support | Operations (Bangladesh) | - |

### Assets & Data Source Licenses
* **Textbooks & Datasets:** NCTB Secondary Textbooks (public educational portal attribution), OpenStax Physics Vol. 1 & Chemistry 2e (**CC BY 4.0**), UCI Student Performance dataset (Cortez & Silva), Common Voice Bengali subset (**CC0**).
* **3D Characters & Environments:** Three upright friendly humanoid GLB characters (`Explorer Diya`, `Scientist Arin`, `Scholar Tasnim`), CC0 Poly Haven HDRI (`studio_small_09_1k.hdr`), and modular escape worlds (`Science Complex`, `Ancient Library`, `Eco City`). Full audit logs in [`docs/ASSETS.md`](docs/ASSETS.md) and [`docs/DATA-LICENSES.md`](docs/DATA-LICENSES.md).
