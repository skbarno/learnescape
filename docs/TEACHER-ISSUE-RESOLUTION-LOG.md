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

## 2. Current Verified Issue Registry Count *(Synced from Live Firestore `teacher_validation_public/summary` @ `2026-12-25T21:34:43Z`)*

| Metric | Current Live Synced Count | Notes |
|---|---:|---|
| Formal Written Issues Logged (`Submitted` .. `Verified`) | **27** | Logged cleanly from `7` submitted Content Reviews and `1` App Experience Review across `6` pseudonymous reviewer entries; original ratings & comments preserved immutably in `teacher_issues`. |
| Critical Open Educational Issues | **4** | Surfaced transparently on `/teacher-validation` (`Critical Educational Errors Open (4)`) and never averaged away; block final approval until fixed & re-validated. |
| Issues Resolved / Fixed | **0** | Pending developer action & status triage inside `/admin?tab=teacher-validation`. |
| Issues Awaiting Re-Validation | **0** | Populates dynamically once developer marks fixes `"Awaiting re-validation"`. |
| Issues Verified After Correction | **0** | Set ONLY through explicit `reValidateTeacherIssue()` confirmation after fixes. |

*(Live issue resolution table exports cleanly to JSON from `/teacher-validation` and `/admin?tab=teacher-validation` as submissions arrive.)*
