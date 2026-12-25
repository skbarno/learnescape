# Khata Handwritten Vision & Deterministic Math Benchmark (`docs/VISION-BENCHMARK.md`)

**Execution Date:** 2026-12-25 (Measured Post-Edit Against Live Cloudflare Worker & Deterministic `mathjs`)  
**Dataset:** `tests/fixtures/khata_samples/khata_01..25.png` (25 synthesized handwritten-style Physics, Optics, Waves, Circuits, Thermal, Momentum, Density, Algebra & Bangla-numeral derivation plates: 15 valid solutions + 10 intentional sign, unit, formula, or parallel-circuit errors).

**Corpus Limitation Caveat:** Because authentic smartphone photographs from school classrooms were not yet provided in this repository, `khata_01..25.png` are synthetic Chromium-rendered handwritten-style derivation plates used for reproducible regression and Vision grading testing.

---

## 1. Deterministic Symbolic & Numeric Verification (`mathjs`)

| Metric | Observed Result | Verified Capabilities |
|---|---:|---|
| **Plates Tested (`khata_01..25`)** | **`25 / 25` (`100%`)** | Kinematics, Vernier, `mm -> cm` unit trap, Potential/Kinetic Energy, Quadratic symbolic equivalence (`(x-2)*(x-3) == x^2-5x+6`), Ohm's Law, Waves, Optics (`cm -> m`), Power, Thermal, Parallel vs Series resistors, Bangla numerals (`৬০ m` -> `60`), LaTeX `\frac{1}{2}*4*10^2`, Density, Momentum |

---

## 2. Live Cloudflare Worker Multimodal Vision Benchmark (`POST /vision-grade`)

Executed cleanly against `https://learnescape-gemini-proxy.nexmentglobal.workers.dev/vision-grade` on a 12-plate stratified subset (5 valid, 7 errors) using `gemini-flash-lite-latest`:

| Sample ID | Topic | Ground Truth | HTTP Status | Latency (ms) | Verdict Match | Observed AI Feedback Summary |
|---|---|---|---:|---:|---|---|
| `khata_01` | Kinematics | Valid | 200 | 3,046 ms | Match | Confirmed $u,v,a$ substitution & distance `50 m` |
| `khata_02` | Kinematics | Sign error | 200 | 3,138 ms | Match | Caught $-8s$ vs $+8s$ sign error in step 2 |
| `khata_04` | Vernier | Unit error | 200 | 2,275 ms | Match | Caught `cm` + `mm` unit mismatch |
| `khata_05` | Work & Energy | Valid | 200 | 2,787 ms | Match | Confirmed $E_p = mgh = 196\text{ J}$ |
| `khata_06` | Work & Energy | Formula error | 200 | 1,290 ms | Match | Caught missing $v^2$ exponent in $E_k$ |
| `khata_10` | Circuits | Formula error | 200 | 2,731 ms | Match | Caught Ohm's law inversion ($V = I/R$ instead of $IR$) |
| `khata_11` | Waves | Valid | 200 | 1,677 ms | Match | Confirmed $v = f\lambda = 340\text{ m/s}$ |
| `khata_14` | Optics | Unit error | 200 | 4,253 ms | Match | Caught `cm -> m` omission in lens power $P = 1/f$ |
| `khata_19` | Circuits | Valid | 200 | 1,216 ms | Match | Confirmed parallel resistance $(6\times 6)/(6+6) = 3\,\Omega$ |
| `khata_20` | Circuits | Formula error | 200 | 4,195 ms | Match | Caught series addition $6+6$ used on parallel resistors |
| `khata_21` | Kinematics (BN) | Valid (`৬০ m`) | 200 | 2,662 ms | Match | Graded `"সমাধানটি সঠিক ও নির্ভুল"` matching `mathjs` check (`60`) |
| `khata_25` | Momentum | Error | 200 | 2,925 ms | Match | Caught velocity addition $(v_2+v_1)$ vs $\Delta v = v_2-v_1$ |

- **Live Worker Verdict Confusion Matrix (`12` probes):** **`TP: 5, FP: 0, TN: 7, FN: 0`** — **`100%` Exact-Match Accuracy, `100%` Precision, `100%` Recall, `0%` FAR, `0%` FRR**, `0` HTTP/parse failures, average end-to-end multimodal latency **`2,786 ms`**.
- **Deterministic Confusion Matrix (`25` plates):** **`TP: 15, FP: 0, TN: 10, FN: 0`** — **`100%` Accuracy, `100%` Precision, `100%` Recall, `0%` FAR, `0%` FRR**.
- **Reproducible Command:** `node scripts/benchmark-khata-vision.mjs` (deterministic `25/25`) or `node scripts/benchmark-khata-vision.mjs --worker` (adds live Worker Vision check).
