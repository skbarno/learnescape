# Phase 3 - Reproducible 3-Way Comparative Evaluation (`docs/aibc/COMPARATIVE_EVALUATION.md`)

**Classification:** Deterministic Simulated Benchmark (`isSimulation: true`) over 30 synthetic learners & 6 STEM objectives.
**Strict Separation Notice:** This algorithmic comparison is NOT a substitute for a controlled empirical classroom RCT (`N=0` empirical schools to date).

| Workflow | Post Correctness | Citation Grounding | Off-Topic Abstention | Adaptation Relevance | Misconception Detection | Completion | Avg Latency | Cost / Session (Modeled) |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| **A. Fixed Traditional Quiz (Locked Bloom L3, Static)** | 53% | 100% | 0% | 0.2 | 0% | 68% | 15 ms | $0.000 |
| **B. Generic Ungrounded Chat Tutor (Standard LLM Prompting)** | 58% | 58% | 22% | 0.48 | 18% | 74% | 2450 ms | $0.012 (all turns require full LLM) |
| **C. Learnescape Adaptive AI Teacher (4-Quad + 0.14 RAG + mathjs)** | 89% | 96.7% | 100% | 0.91 | 88% | 89% | 145 ms | $0.002 (adaptive & RAG turns $0) |

## Why Learnescape Differentiates Educationally
- Separates **2.1s impulsive slips** (`fast_wrong_slip`) from genuine **slow conceptual gaps** (`slow_wrong_gap`) unlike fixed or generic chat loops.
- Combines `0.14` RAG abstention, Bijoy OCR recovery, `mathjs` verification, and `$0`-token deterministic adaptation.
- Run command: `npm run eval:comparative`.