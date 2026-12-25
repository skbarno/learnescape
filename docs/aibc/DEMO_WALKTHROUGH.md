# Judge & Evaluator Live Walkthrough Guide (`docs/aibc/DEMO_WALKTHROUGH.md`)

**Goal:** Enable any independent AIBC judge to verify `Diagnosis -> Lesson -> Feedback -> Progress`, RAG grounding, PDF-to-3D generation, and security controls within 180 seconds.

---

## Step 1: Zero-Login Adaptive Loop (`/demo`, ~45 seconds)
1. Open `https://learnescape.web.app/demo`.
2. Click **"Start 90-Second Guided Demo"** (seeded learner explicitly tagged *Synthetic demo data*).
3. **Diagnosis:** Inspect initial learner mastery, Bloom level (`L2`), and detected misconceptions.
4. **Feedback (2-Second Slip Test):** Click *"Simulate Fast Wrong (2.1s)"*. Confirm the `DifficultyControllerAgent` classifies `fast_wrong_slip`, **holds Bloom level**, tags `probable_slip_or_guess`, and surfaces a contextual hint.
5. **Lesson & Step-Up:** Click *"Simulate Fluent Correct (4.8s)"* to verify Bloom increments `L2 -> L3` with `"Why this question?"` explanation + Agent Trace Drawer.
6. **Abstention Proof:** Open `/data`, search `"pizza"` or `"chocolate cake"` — confirm RAG abstains (`< 0.14` threshold) instead of hallucinating citations.

## Step 2: Authentic Student Experience (`/demo-user` & `/app/escape/phy-c9-ch01`, ~60 seconds)
1. Visit `https://learnescape.web.app/demo-user` (instant Student session).
2. Click **Play Lab Escape** (`/app/escape/phy-c9-ch01`) to interact with 3D stations, solve KaTeX/CQ tasks (`ক–ঘ`), and hear Bangla voice guidance ("সাথী").
3. Open **My Games** (`/app/my-games`) and generate a custom 5-station escape game from any topic prompt or uploaded PDF.
4. Open **AI Tutor -> Impact & Eval** (`/app/tutor`) to inspect Form A Pre-Test, Form B Post-Test, Normalized Gain $g$, and isolated simulation benchmarks.

## Step 3: Security, Docs & Governance (`/security`, `/docs`, `/requirements`, ~45 seconds)
1. Open `https://learnescape.web.app/security`: run the live PII + prompt-injection tester (redacts email, BD phone, 13-digit NID and blocks `ignore previous instructions`) and inspect Export/Delete account controls.
2. Open `https://learnescape.web.app/docs`: verify all 27 pitch/technical sections, inline SVG diagrams, Modeled `$100.1M` ARR assumptions, Team Nexment Global, search, and Markdown/PDF exports.
