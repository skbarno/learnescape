# User Research, Adoption Tally & Authentic Feedback Policy (`docs/USER-RESEARCH.md`)

---

## 1. Reported Early Cohort Summary (`N = 40`)
Provided directly by the founder across initial outreach and early usage of LearnEscape:

| Metric | Reported Count | Denominator | Computed Rate | Verification Status |
|---|---:|---:|---:|---|
| Total Reported User Base | **40** | 40 | **100.0%** | Owner-Reported Cohort Baseline |
| Users Who Actually Engaged | **37** | 40 | **92.5%** | Owner-Reported (Pre-Telemetry) |
| Users Who Completed >=1 Lesson | **31** | 40 | **77.5%** | Owner-Reported (Pre-Telemetry) |
| Users Who Completed Pre & Post Test | **30** | 40 | **75.0%** | Owner-Reported (Pre-Telemetry; raw item scores not digitally stored) |
| Users Who Used AI Adaptive / Feedback | **34** | 40 | **85.0%** | Owner-Reported (Pre-Telemetry) |
| Returning Users | **27** | 40 | **67.5%** | Owner-Reported (Pre-Telemetry) |

**Attrition Observation:** `40 -> 37 engaged -> 31 completed >=1 lesson -> 30 completed pre+post -> 27 returning` indicates that `10` out of `40` reported users (`25.0%`) dropped off before completing both Pre and Post tests, and `13` (`32.5%`) did not return for subsequent sessions.

---

## 2. Qualitative User Feedback & Testimonial Moderation Governance
Implemented live at `/pilot-evidence` (submission) and `/admin?tab=pilot-feedback` (review & curation):

1. **Collected Fields (Privacy-Minimized):** Grade bracket (`Class 1-5` .. `Other`), Most Useful Feature selector, `1–5` Likert ratings (Learning Experience, Ease of Use, Perceived Understanding Improvement, AI Tutor Usefulness, Adaptive Experience, Likelihood of Returning), optional unedited Written Feedback, and optional Suggestions for Improvement.
2. **Minors & PII Safeguards:**
   - Zero names, email addresses, or phone numbers are requested or stored.
   - `GuardrailAgent` automatically scrubs accidental emails, Bangladeshi `+880`/`01...` phone numbers, and NID numbers from written text before storage.
   - Submissions from `Class 1-5` or `Class 6-8` require guardian or school institutional consent confirmation.
3. **Private vs Public Separation:**
   - Every submission enters `pilot_feedback` with `status: "pending_review"`.
   - Public testimonials (`public_testimonials`) display ONLY quotes where BOTH `publishConsent === true` AND admin approval (`approved_public`) exist, preserving verbatim user wording without fabrication.
   - Positive Likert ratings are explicitly labeled **Perceived Experience (Self-Reported Feedback)** and are never treated as objective proof of score improvement.
