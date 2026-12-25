# Customer Discovery, Institutional Pilot & Live Cost Validation (`docs/aibc/CUSTOMER_DISCOVERY_AND_PILOT_FRAMEWORK.md`)

**Honesty Rule:** Zero fabricated customers, LOIs, pricing commitments, or revenue. Clearly separates **Observed Telemetry**, **Mathematical Assumptions**, and **External Discovery Protocols**.

---

## 1. Verified Infrastructure Telemetry vs Commercial Cost Assumptions

Measured directly from live Cloudflare Worker & static export on `2026-12-25`:
- **Frontend Delivery Overhead:** Next.js 15 static assets (`311 kB` initial JS on `/`, `186 kB` on `/docs`) cached cleanly on Firebase Hosting Spark tier; **observed deterministic 4-quadrant routing + `mathjs` verification + local RAG search cost `$0.00` in external LLM tokens**.
- **Edge AI Inference Latency Observed:**
  - `POST /rag-search` (Full 1,366-chunk index search): **`19–28 ms`**, **`$0.00` LLM cost** (pure vector math inside Worker).
  - `POST /vision-grade` (`gemini-flash-lite-latest`, 12 Khata images): **`3,627 ms` avg latency**, capped by Worker `300s` in-memory/edge caching & `25 req/min` IP limits.
- **Why `$0` Adaptive Turns Matter Financially:** In traditional chat tutors, 100% of question hints, difficulty steps, and feedback require LLM calls. In Learnescape, adaptive state transitions, Pre/Post scoring, math checking (`mathjs`), and passage citation retrieval run deterministically (`$0` variable token cost), limiting Gemini inference purely to novel user-uploaded PDFs, open handwritten Khata reviews, and first-time TTS synthesis.

---

## 2. Modeled Pricing vs Unverified Commercial Assumptions

| Metric | Current Evidence Status | Modeling Basis | What Is Missing (`Category C/D`) |
|---|---|---|---|
| **B2C Pro (`~199 BDT/mo` BD, `$6.99/mo` Global)** | **Assumption only** | Benchmarked against local coaching fees (`1,500–3,000 BDT/mo`) & global EdTech tiers | Willingness-to-pay survey & conversion rate (`%` free-to-paid) |
| **B2B School (`~60 BDT/student/mo`)** | **Assumption only** | Modeled on bulk school lab licenses + CSV analytics | Signed school MOU / procurement test with principals |
| **FDE-G7 `$100.1M` ARR Scenario** | **Modeled scale capacity** | `4.2M` B2C (`$15/yr`) + `3.8M` B2B seats (`$6.60/yr`) + `$12M` Publisher MCP SDK | Multi-country execution post-pilot |

---

## 3. Ready-to-Run Institutional Discovery & 30-Day Pilot Kit (`Category C`)

For upcoming meetings with Dhaka secondary school heads & coaching center directors:
1. **5 Discovery Questions (No Leading Pitch):**
   - *How many hours per week do your SSC teachers spend manually checking Physics/Math Khata scripts?*
   - *How do you currently tell whether a weak MCQ score happened from rushing vs conceptual gaps?*
   - *What per-student monthly cost fits a guardian-paid or school-bundled supplemental tool?*
   - *Which 2 chapters cause the highest SSC dropout/failure rates this term?*
   - *What privacy assurances does your institution require before students use an online app?*
2. **Pilot Success Exit Criteria (`30 Days`, `N >= 30`):** Measure median Normalized Gain `g`, weekly active chapter completions, and guardian/principal renewal intent before quoting commercial ROI.
