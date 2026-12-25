# Khata Handwritten Vision Benchmark (`docs/VISION-BENCHMARK.md`)

**Test Corpus Caveat:** Because smartphone photos were not yet supplied in repo, these 10 test images (`tests/fixtures/khata_samples/khata_01..10.png`) are synthesized handwritten-style Physics/Algebra derivation plates with known ground truth (5 valid, 5 sign/unit/formula errors) compared against deterministic symbolic truth.

| Model | Agreement vs Ground Truth | Errors/404s | Avg Latency (ms) |
|---|---:|---:|---:|
| `gemini-flash-lite-latest` | 10/10 (100%) | 0 | 2279 ms |
| `gemini-pro-latest` | 0/10 (0%) | 10 | 156 ms |
| `gemini-flash-latest` | 0/10 (0%) | 10 | 171 ms |

Selected primary vision grading model: `gemini-flash-lite-latest`.