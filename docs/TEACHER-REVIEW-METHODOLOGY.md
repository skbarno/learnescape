# Teacher Review, Overlap & Re-Validation Methodology (`docs/TEACHER-REVIEW-METHODOLOGY.md`)

**Target Reviewer Cohort:** `2–3` real secondary/STEM teachers (`tchr_01`, `tchr_02`, `tchr_03`).

---

## 1. Privacy-First Reviewer Onboarding
- Each teacher receives a pseudonymous ID (`tchr_XX_...`) displayed in internal audit trails and aggregate statistics.
- Real names, years of teaching experience, subject expertise, classes taught, qualifications, and institution names are stored **privately** (`consentPrivateRecord: true`) inside admin-restricted collections (`teacher_reviewers`) and are **NEVER exposed publicly** (and no personal email/phone fields are collected or published).
- Public display of a teacher's name or direct testimonial quote requires a separate explicit opt-in (`consentPublicNameAttribution: true`).

---

## 2. Two-Stage Review Execution
1. **Stage 1 — Content Validation (`/teacher-validation` -> Content Review):** Reviewers inspect selectable curriculum questions (`QUESTION_BANK` items, 3D Lab Vernier/Screw Gauge stations, 4-part CQs) independently using Criteria `A–J`.
2. **Stage 2 — Application Experience Validation (`/teacher-validation` -> App Experience):** Reviewers execute assigned live workflows inside `learnescape.web.app` (`/app/tutor`, `/app/escape/phy-c9-ch01`, `/app/my-games`), tick the features actually inspected (`testedFeatures`), and score the 13 application criteria.

---

## 3. Independent Overlap & Agreement Policy (`2+` Reviewers)
- **Overlapping Item Assignment:** Core items (e.g., `phy-kin-pre-1`, `lab-phy-c9-ch01-vernier`, `lab-phy-c9-ch01-cq`) are assigned independently to `>= 2` teachers without showing the first teacher's ratings prior to submission.
- **Computed Descriptive Metrics (`computeOverlappingAgreement`):**
  - Overlapping item count
  - Exact rating agreement % (criterion ratings matching identically across shared numeric ratings)
  - Within-1 agreement % (`|r1 - r2| <= 1`)
  - Explicit disagreement table showing per-criterion divergences (`|r1 - r2| > 1`)
  - Separate `hasUnresolvedCriticalError` boolean
- **Honest Small-Sample Caveat:** With `2–3` teacher reviewers, percentage agreement serves as a **diagnostic quality-control signal**, NOT statistically high-powered inter-rater reliability (e.g., asymptotic Fleiss' kappa). Critical disagreements trigger mandatory joint inspection rather than statistical averaging.
- **No Averaging Away Critical Errors:** A single `Critical` issue keeps an item visibly unapproved regardless of `5/5` scores from another reviewer or high mean scores on other dimensions.

---

## 4. Issue Resolution & Independent Re-Validation Protocol
1. Every criterion rated `<= 3`, carrying severity `Critical..Low`, or containing a suggested correction automatically creates an immutable issue (`ISS-...`).
2. Developer updates content/UI and logs `developerAction` + date (`Fixed` -> `Awaiting re-validation`). **Original `originalRating` and `originalComment` can never be edited.**
3. Original reviewer (or another qualified teacher in the same domain) opens **Re-Validation** on `/teacher-validation`, inspects the fix, assigns a `newRating`, enters confirmation notes, and marks the issue **`Verified after correction`** (or returns it to **`Submitted`** if still flawed).
