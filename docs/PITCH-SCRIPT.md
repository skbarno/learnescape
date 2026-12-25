# Learnescape 180-Second Finals Pitch Script (`docs/PITCH-SCRIPT.md`)

**Format:** International AI Builders Congress 2026 Finals (5 min total: 1 min transition + 3 min live pitch + 1 min scoring)  
**Track:** LearnSphere AI : Challenge: AI Teacher  
**Live URL:** https://learnescape.web.app  
**Demo Route (Low-Bandwidth Safe):** https://learnescape.web.app/demo

---

## 0:00 - 0:30 | Problem (Bangladesh Market & Passive Chatbots)
- **Hook:** "In Bangladesh, over 37 million school students study technical subjects like Physics and Chemistry using rote memorization, because 1-on-1 tutoring is expensive and classroom student-to-teacher ratios exceed 50 to 1."
- **Why Chatbots Fail:** "Generic AI wrappers give students the same wall of text whether they guess in two seconds or struggle for forty seconds. Worse, when asked outside their scope, generic models hallucinate without citing a single curriculum textbook."
- **Specific Ask:** "For LearnSphere AI Teacher, judges asked for measurable score improvement through learner profiling, adaptive difficulty, and curriculum RAG."

## 0:30 - 1:00 | Solution (Learnescape AI Teacher)
- **Pitch:** "Learnescape is an adaptive bilingual AI Teacher grounded in peer-reviewed OpenStax and Bangladesh NCTB textbooks, with an optional single-player 3D arena purely as an engagement layer."
- **Core Differentiator:** "Instead of just tracking right or wrong, our Difficulty Controller tracks accuracy AND response latency across Bloom's Taxonomy levels 1 to 6, explaining 'Why this question?' and switching smoothly between Bangla and English."

## 1:00 - 2:00 | Live Demo (`/demo` on Screen)
- **Action 1 (0:05):** Open `/demo` and click **Start 90-Second Demo** (explicitly labeled synthetic Class 10 learner starting at 40% Kinematics Pre-Test).
- **Action 2 (0:20):** Point to the **'Why this question?'** reasoning badge and answer **wrong fast** (simulated <= 3.5s rapid guess) or **wrong slow** (> 3.5s conceptual gap):
  - Show how a **fast wrong slip** holds the Bloom tier and reveals a targeted hint instead of dropping difficulty prematurely.
  - Show how answering **fast right** steps up Bloom tier (`L2 -> L3`), updating mastery live.
- **Action 3 (0:40):** Click the grounded **RAG Citation** query (`"kinetic energy doubled"`) -> point to the **OpenStax CC BY 4.0** & **NCTB** source badges, then click the off-topic test (`"chocolate cake"`) to show honest **abstention** when similarity drops below `0.14`.
- **Action 4 (0:55):** Complete the **Equivalent Post-Test Form B** button -> watch normalized learning gain $g = (\text{post} - \text{pre}) / (100 - \text{pre})$ update immediately inside the Impact card.

## 2:00 - 2:30 | AI Architecture & Responsible Engineering (`/architecture` & `/security`)
- **9-Agent Orchestration:** "Click the collapsible Agent Trace panel: Guardrail (PII email redaction + prompt-injection defense), Retriever (hybrid vector + BM25 re-ranking over chunked OpenStax/NCTB passages), Difficulty Controller, Question Generator, Profiler, Socratic Hint Ladder, Khata Concept Reviewer, Language Coach, and Progress Analyst."
- **Honesty & Sovereignty:** "Gemini OCR, Khata Vision, CQ grading, and synthesis run through our dedicated Cloudflare Edge Worker holding `GEMINI_API_KEY` securely off-client. When offline or on weak Wi-Fi, Learnescape states so transparently and drops to deterministic OpenStax/NCTB curriculum passages and `mathjs` verification. Students can inspect, export JSON, or delete their memory anytime."

## 2:30 - 3:00 | Impact, Evaluation & Business Viability (`/presentation`)
- **Measured vs Simulated:** "Because we never mix synthetic benchmarks with real students, our real pilot cohort view starts with sample size N and CSV export for school pilots, completely separated from our deterministic 30-learner simulation harness (+0.639 normalized gain delta over a fixed Bloom 3 baseline)."
- **Viability & Ask:** "Built for Bangladesh coaching centers and secondary schools via affordable institutional seats and freemium B2C tiers, scaling across STEM curricula on stateless caching infrastructure. We are Learnescape. Ready for your questions."
