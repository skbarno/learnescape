# Teacher Validation Issue Resolution Log (`docs/TEACHER-ISSUE-RESOLUTION-LOG.md`)

**Workflow Engine:** `src/lib/teacher-validation.ts` (`updateTeacherIssueStatus`, `reValidateTeacherIssue`)  
**Firestore Collection:** `teacher_issues/{issueId}` (`allow update: if isAdmin() && areImmutableFieldsUnchanged(['issueId', 'reviewerPseudoId', 'targetId', 'criterion', 'originalRating', 'originalComment', 'severity', 'createdAt'])`)

---

## 1. Tracked Issue Data Schema
Every formalized issue row (`ISS-<TIMESTAMP>-<CRITERION>`) retains a permanent append-only `auditTrail[]` alongside immutable original teacher fields:
- **Issue ID:** Unique `ISS-...` identifier
- **Reviewer ID:** Pseudonymous `tchr_...`
- **Feature / Content ID:** Target question, lab station, or application workflow ID
- **Criterion & Original Rating:** Preserved immutably (`originalRating`)
- **Original Teacher Comment:** Preserved immutably (`originalComment`)
- **Severity:** `Critical` | `High` | `Medium` | `Low`
- **Suggested Change & Developer Action:** Explicit mapping from feedback to fix
- **Status Lifecycle:** `Submitted` -> `Under review` -> `Accepted` / `Rejected with reason` -> `Fixed` -> `Awaiting re-validation` -> `Verified after correction`
- **Resolution Date & Re-Validation Block:** `reReviewerPseudoId`, `reReviewDate`, `newRating`, confirmation note, final verified state.

---

## 2. Current Verified Issue Registry Count

| Metric | Current Digital Count | Notes |
|---|---:|---|
| Formal Written Issues Logged (`Submitted` .. `Verified`) | **0** | Framework live at `/teacher-validation` & `/admin?tab=teacher-validation`. Informal verbal feedback from early teacher discussions is intentionally NOT fabricated into synthetic issue rows. |
| Critical Open Educational Issues | **0** | Evaluated live as `2–3` real teachers complete written rubric forms. |
| Issues Awaiting Re-Validation | **0** | Populates dynamically once developer marks fixes `"Awaiting re-validation"`. |
| Issues Verified After Correction | **0** | Set ONLY through explicit `reValidateTeacherIssue()` execution (`re-reviewer` verification). |

*(Live issue resolution table exports cleanly to JSON from `/teacher-validation` and `/admin?tab=teacher-validation` as submissions arrive.)*
