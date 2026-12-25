# Ethical Real-World Pilot Protocol (`docs/aibc/ETHICAL_PILOT_PROTOCOL.md`)

**Status:** Infrastructure implemented & verified; live school execution **`Category C / D` (Requires human student participation & institutional partners)**.

---

## 1. Study Design & Scientific Rigor
- **Design:** Within-subject & cohort Pre-Test (Form A) -> Learnescape Adaptive Escape & AI Tutor Intervention -> Post-Test (Form B) + optional 14-day retention check.
- **Minimum Sample Target:** `N >= 30` anonymized students across 1–2 SSC/Class 9–10 cohorts to prevent small-sample noise.
- **Anti-Contamination Rule:** Real learner records persist solely in `learnescape_real_memory_v1` / `learnescape_cohort_pilot_records_v1` and never mix with `learnescape_synthetic_memory_v1` or `runSimulatedBaselineBenchmark()`.
- **Causation vs Correlation Safeguard:** Report raw Pre%, Post%, Normalized Gain $g = (\text{post} - \text{pre}) / (100 - \text{pre})$, time-on-task, and attrition/incomplete rate transparently; explicitly note lack of randomized control arm if run as a single-group cohort study.

---

## 2. Child Protection, Consent & Privacy Rules
1. **Informed Guardian Consent (`<18` / `<13` Gate):**
   - For under-13 participants, guardian must sign physical/digital consent form in Bangla (`"আমার সন্তানের পড়াশোনার উন্নতি যাচাইয়ের জন্য ছদ্মনাম (@username) ভিত্তিক পরীক্ষা ও গবেষণায় সম্মতি দিচ্ছি"`).
   - Signup enforces explicit under-13 consent check before account activation (`src/components/auth/SignupView.tsx`).
2. **Minimum Necessary Data & Pseudonymization:**
   - Assign study IDs mapped to student-chosen handles (`@scholar_XX`); **never transmit student real names, phone numbers, roll numbers, or school ID numbers** to Cloudflare Worker or third-party AI APIs.
3. **Voluntary Exit & Instant Data Erasure:**
   - Any guardian or learner may download JSON progress and execute **Delete Account & Stored Memory** from `/security` with zero penalty.

---

## 3. Data Quality Checklist (Before Reporting Pilot Outcomes)
- Exclude incomplete Pre-only or Post-only learners into a separate **Attrition Count** rather than hiding drop-outs.
- Flag suspicious ultra-fast Post completions (`< 3.5s/item`) via `rapid_guess_slip` telemetry.
- Require `npm run test:aibc` & `npm run eval` pass before exporting final anonymized cohort CSV.
