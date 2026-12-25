# Teacher Content & Application Review Rubric (`docs/TEACHER-REVIEW-RUBRIC.md`)

**Implemented in:** `src/lib/teacher-validation.ts` (`CONTENT_VALIDATION_CRITERIA`, `APPLICATION_EXPERIENCE_CRITERIA`, `RATING_LABELS`).

---

## 1. Consistent 1–5 Rating Scale (+ `N/A`)

| Rating | Label | Operational Meaning |
|---:|---|---|
| **1** | `Unacceptable` | Scientifically false, misleading, or pedagogically broken; triggers automatic tracked issue. |
| **2** | `Needs major revision` | Substantive error in answer key, grade difficulty, or Bloom alignment; blocks item approval. |
| **3** | `Acceptable with improvements` | Usable core concept, but requires clarification or cleaner phrasing; spawns improvement issue. |
| **4** | `Good` | Accurate and aligned; optional minor polishing note. |
| **5** | `Excellent` | Ready exemplar without substantive defects. |
| **N/A** | `Not Applicable / Untested` | Required when English doesn't apply or when an application feature was not inspected yet. |

> **Critical Governance Rule:** A numerical rating (even `5/5`) **never automatically equals approval**. Explicit status review + zero open `Critical` errors + verified live feature inspection are mandatory.

---

## 2. Severity Classification

| Severity | Definition | Approval Effect |
|---|---|---|
| **Critical** | Incorrect or misleading educational information (wrong formula, faulty answer key, unsafe misconception reinforcement). | **Hard Blocks Approval** (`submitTeacherContentReview` & `submitTeacherAppReview` reject `"Approved"` status until fixed & re-validated). Never averaged away by high scores on other criteria. |
| **High** | Major curriculum or pedagogical mismatch (wrong Bloom tier, wrong grade difficulty, unusable explanation). | Requires tracked resolution (`ISS-...`) & fix verification. |
| **Medium** | Significant clarity, distraction-option, or task usability issue. | Tracked cleanly in issue resolution workflow. |
| **Low** | Minor language typo, LaTeX formatting, or minor visual issue. | Logged for polish without hiding audit trail. |

---

## 3. Content Validation Criteria (`A` through `J`)
For every assigned question, Lab simulation station, or explanation block, each teacher records `Rating`, `Written Comment`, `Suggested Correction`, `Severity`, and `Review Status`:
- **A.** Curriculum alignment
- **B.** Factual accuracy
- **C.** Question quality
- **D.** Answer-key correctness
- **E.** Explanation quality
- **F.** Grade-level suitability
- **G.** Difficulty appropriateness
- **H.** Bloom's Taxonomy classification
- **I.** Bangla language quality
- **J.** English language quality (where applicable)

---

## 4. Application & Learning Experience Criteria (`13` Dimensions + Feature Inspection Gate)
Reviewers must execute actual tasks on the live site (`/app/tutor`, `/app/escape/phy-c9-ch01`, `/app/my-games`, `/app/practice`) and check tested features BEFORE rating:
1. Overall navigation *(requires Navigation workflow check)*
2. Student usability *(requires Navigation workflow check)*
3. AI tutor response quality *(requires Adaptive Tutor workflow check)*
4. Explanation clarity *(requires Adaptive Tutor workflow check)*
5. Adaptive learning decisions *(requires Adaptive Tutor workflow check)*
6. Bloom's Taxonomy progression *(requires Adaptive Tutor workflow check)*
7. Pre-Test/Post-Test suitability *(requires Pre/Post assessment check)*
8. Learning feedback *(requires Pre/Post assessment check)*
9. 3D Science Lab educational relevance *(requires 3D Science Lab task check)*
10. PDF-to-3D learning mission usefulness *(requires PDF-to-3D builder check)*
11. Bengali experience *(requires Bilingual/Accessibility check)*
12. English experience *(requires Bilingual/Accessibility check)*
13. Accessibility and usability *(requires Bilingual/Accessibility check)*

`submitTeacherAppReview()` programmatically blocks rating any criterion whose paired workflow was not checked as tested, and blocks overall `Approved` status unless all 6 live workflows were tested without unresolved `Critical` bugs.
