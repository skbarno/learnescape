# 180-Second Live Presentation Script (`docs/aibc/PRESENTATION_SCRIPT.md`)

**Event:** AIBC 2026 Finals (Total slot: 5 minutes = 1 min transition + **3 min live pitch** + 1 min scoring)  
**Target Narrative:** `Diagnosis -> Lesson -> Feedback -> Progress` (`Challenge 3.1`)

---

## [0:00 - 0:25] PROBLEM & BENEFICIARIES (25s)
> "Across Bangladesh, 37 million K-12 learners face 50:1 classrooms where individualized tutoring is unaffordable. Meanwhile, generic AI chatbots hallucinate answers, ignore local Bijoy-encoded textbooks, and treat a 2-second impulsive tap identically to a 25-second conceptual struggle. Students spend hours in 3D games like PUBG and Free Fire because games give missions, feedback, and mastery progression — studying feels lifeless next to them."

## [0:25 - 0:50] SOLUTION PROMISE (25s)
> "Learnescape turns any textbook chapter or student-uploaded PDF into a playable 3D escape game powered by a grounded, Bangla-first AI Teacher — Sathi. Instead of passive chat, every station challenges the learner inside a real adaptive loop: **Diagnosis, Lesson, Feedback, and measurable Progress**."

## [0:50 - 1:35] LIVE DEMO: DIAGNOSIS -> LESSON -> FEEDBACK -> PROGRESS (45s)
*(Show `https://learnescape.web.app/demo` and `/app/escape/phy-c9-ch01`)*
1. **Diagnosis (`10s`):** "In `/demo`, our Profiler runs short diagnostic probes to capture grade, Bloom level, response latency, and misconceptions."
2. **Lesson (`10s`):** "Next, the Retriever pulls grounded textbook citations (`OpenStax` / `NCTB`, enforcing a `0.14` abstention gate on off-topic prompts) and speaks concepts in natural Bangla."
3. **Feedback (`15s`):** "Watch our 4-quadrant controller: answer wrong in `2.1` seconds and Learnescape detects a rapid guess slip — holding difficulty and revealing a hint instead of punishing the learner. Slow conceptual misses step down Bloom level and re-teach."
4. **Progress (`10s`):** "Equivalent Form A Pre-Tests and Form B Post-Tests measure normalized learning gain $g = (\text{post} - \text{pre}) / (100 - \text{pre})$, strictly separated from synthetic demos."

## [1:35 - 2:20] AI DEPTH, ARCHITECTURE & CHILD SAFETY (45s)
> "Under the hood, 9 single-responsibility agents coordinate a static edge frontend with a hardened Cloudflare Worker (`GEMINI_API_KEY` isolated at edge, 25 req/min limits), 5 MCP servers (`22` tools), KaTeX + deterministic `mathjs` verification (verified `25/25` symbolically and `12/12` live Worker vision verdicts), and instant PDF-to-3D escape generation in `/app/my-games`. For minors' safety: `@username`-only leaderboards, under-13 parental consent, zero stranger chat, PII/NID redaction, salted credential digests, real Firebase Auth SDK hooks, and full memory/account deletion."

## [2:20 - 3:00] COMMERCIAL VIABILITY, HONESTY & ASK (40s)
> "Our pre-revenue business model pairs freemium B2C (~199 BDT/mo locally, $6.99/mo globally) with ~60 BDT/student/mo institutional cohort tools and publisher MCP licensing — modeling a >80% gross-margin architecture because adaptive routing costs $0 in LLM tokens. We are pre-revenue today and never fabricate pilot numbers: our built-in cohort join codes and CSV exports are ready for our post-Congress Dhaka school pilot. Thank you — Team Nexment Global."
