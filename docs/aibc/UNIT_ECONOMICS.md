# Commercial Viability & Unit Economics Model (`docs/aibc/UNIT_ECONOMICS.md`)

**Criterion C Focus:** Learning assessments, learner testing, and institutional pricing (`Challenge 3.1` & `FDE-D6/G7`).  
**Honesty Disclosure:** Learnescape is currently a **pre-revenue functional prototype**. Zero customers, sales, LOIs, or revenue are claimed. All figures below are transparent **planning assumptions**.

---

## 1. Cost Architecture per Active Learner (Infrastructure Reality)

| Cost Layer | Architecture Choice | Measured / Modeled Unit Cost | Why It Scales Cleanly |
|---|---|---|---|
| **Frontend & Static RAG Delivery** | Next.js 15 Static Export (`out/`) on Firebase Hosting CDN | Near `$0` up to Spark free tier limits; CDN cents per GB | 4-quadrant Bloom adaptation, local RAG, `mathjs`, and Three.js execute in browser |
| **Adaptive Policy Routing** | Client deterministic TypeScript engine (`ai-agents.ts`) | **`$0.00` LLM token cost per turn** | Every answer classification (`fast/slow x correct/wrong`) consumes zero AI tokens |
| **AI Inference Gateway** | Cloudflare Worker proxy (`worker.js`) using Flash-Lite first, 300s response cache, `25 req/min` IP cap, `1,200/day` cap | Modeled **~8% to ~14% of B2C ARPU** under cached usage | Pre-bundled Sathi WAV files eliminate repeat TTS calls for tour narration; edge cache deduplicates identical textbook tutor queries |

---

## 2. Modeled Pricing Tiers & Institutional Adoption Model

| Tier | Target Buyer | Bangladesh Modeled Pricing | Global Modeled Pricing | Institutional Sales & Retention Assumptions (Unverified) |
|---|---|---|---|---|
| **Freemium B2C** | Individual Class 1–12 learners | Free Ch. 1 Escape + Diagnostic | Free tier | Organic loop via friend challenges & chapter share links |
| **Learnescape Pro (B2C)** | Regular students & exam prep | **~199 BDT / mo** (`~$1.75 USD`) | **$6.99 / mo** (`$69 / yr`) | Unlocks unlimited PDF-to-3D generation, Khata Vision grading & Sathi TTS; assumed seasonal SSC/HSC retention spikes |
| **Institutional B2B** | High schools & coaching academies | **~60 BDT / student / mo** (`~$6.60 USD / yr`) | **$12 – $18 / seat / yr** | Pre/Post normalized gain cohort analytics, CSV exports & risk triage; **assumed 3–6 month B2B sales cycle** (not yet validated with signed contracts) |
| **Publisher / Exam-Prep SDK** | Educational publishers & test centers | Custom enterprise tiers | **$12 – $19 / mo** or MCP API | White-label MCP licensing (`mcp/*`) converting publisher catalogs into 3D mastery games |

---

## 3. FDE-G7 `$100.1M` Annual Revenue Capacity Scenario (Modeled Sensitivity)

Per AIBC Framework v4.0: *"USD100 million revenue is a scenario, not an entry condition or bonus."*

| Revenue Pillar | Target Scale Volume | Blended Annual ARPU | Modeled ARR |
|---|---|---|---|
| Global & Regional B2C Pro | `4.2M` paying learners | `$15.00 / yr` | **`$63.0M`** |
| Institutional School & Coaching Seats | `3.8M` seats | `$6.60 / seat / yr` | **`$25.1M`** |
| Publisher MCP SDK & Exam-Prep Packs | Global partners & prep cohorts | Enterprise SaaS tiers | **`$12.0M`** |
| **Total Modeled Scenario Capacity** | | | **`$100.1M` ARR (`>80%` modeled gross margin)** |

---

## 4. Open Commercial Gaps & Pilot Discovery Roadmap

1. **Missing Evidence:** Zero verified paying subscribers, signed coaching LOIs, or CAC payback data today.
2. **Next Discovery Milestone:** Run a 30-day consent-based pilot cohort (`N >= 50` SSC students) with partner Dhaka coaching teachers using built-in `cohortCode` & CSV exports to measure actual willingness-to-pay and pre/post learning gain.
