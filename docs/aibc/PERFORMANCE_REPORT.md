# Performance & Latency Benchmark Report (`docs/aibc/PERFORMANCE_REPORT.md`)

**Execution Date:** 2026-12-25 (Actual Live Production Measurements from `https://learnescape.web.app/`)

---

## 1. Observed Production Page Load & API Latencies

| Target / Endpoint | Measured Load / Response Time | Bundle / Asset Strategy | Status |
|---|---|---|---|
| **Live `/` (Home + Lazy 3D Arena)** | **`2,595 ms`** (`waitUntil: "load"`) | Three.js scene dynamic-imported (`ssr: false`) behind static hero poster (`311 kB` first-load JS on `/`) | **Measured** |
| **Live `/docs` (All 27 Sections + SVGs)** | **`679 ms`** | Vector inline SVGs + static prerender (`186 kB` first-load JS) | **Measured** |
| **Live `/demo` (90s Judge Flow)** | **`709 ms`** | Deterministic client loop (`158 kB` first-load JS) | **Measured** |
| **Live `/signup`** | **`732 ms`** | Clean form bundle (`135 kB` first-load JS) | **Measured** |
| **Live `/presentation`** | **`761 ms`** | `167 kB` first-load JS | **Measured** |
| **Live `/data` & `/security`** | **`1,083 ms` & `1,071 ms`** | Client RAG/Guardrail checks (`161 kB` & `153 kB` first-load JS) | **Measured** |
| **Worker `GET /health`** | **`75 ms`** (HTTP 200) | Cloudflare Global Anycast Edge | **Measured** |
| **Worker `POST /rag-search` (Valid)** | **`28 ms`** (HTTP 200) | Edge vector match (`score = 0.4495`) | **Measured** |
| **Worker `POST /rag-search` (Abstention)** | **`19 ms`** (HTTP 200) | Fast zero-LLM-token rejection | **Measured** |

---

## 2. Concurrency & Scale Architecture Boundaries (Honest Disclosure)

- **Measured Locally/Live Today:** Single-client sequential Playwright and API benchmarks + local Chromium 3D rendering (`60fps` target desktop, lightweight low-poly GLBs).
- **Not Executed:** Synthetic multi-thousand virtual-user load testing (e.g. k6/Locust concurrency stress test) was not executed so no fabricated throughput RPS is reported.
- **Scale Bottleneck Under Free Tier:** Cloudflare Worker intentionally enforces `25 req/min` per IP, `15 req/min` per user, and `1,200 req/day` daily quota on the free Gemini tier; school-wide deployment requires Paid Tier 1 quota elevation.
