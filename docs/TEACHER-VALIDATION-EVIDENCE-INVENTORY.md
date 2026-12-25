# Teacher Validation Evidence Inventory (`docs/TEACHER-VALIDATION-EVIDENCE-INVENTORY.md`)

**Discovery Date:** 2026-12-26  
**Scope:** Complete inspection of codebase, documentation (`docs/*.md`, `docs/aibc/*.md`), curriculum banks (`src/lib/`), and project-owner disclosures prior to creating any new validation records.

---

## Summary Classification Table

| ID | Finding | Source Location | Classification | Verification / Handling Rule |
|---|---|---|---|---|
| **EV-01** | Team Curriculum & QA Member role assigned (`Jannatul Fardaus Masuma` — *"NCTB syllabus alignment, Bloom's Taxonomy rubric structuring, and bilingual question validation"*). | `docs/TEAM.md`, `src/lib/docs-cms.ts` | **1. Existing documented evidence** | Internal team role assignment documented; formal item-by-item rubric score sheets from external teachers are not attached here. |
| **EV-02** | Structured 19-question bilingual curriculum bank (`QUESTION_BANK` — Form A Pre / Form B Post variants, Bloom L1–L6 tags) + 1,366 OCR Physics passages + 100% EN/BN automated parity. | `src/lib/rag-pipeline.ts`, `src/lib/nctb-physics-2026.ts`, `scripts/run-eval.mjs` | **1. Existing documented evidence** | Curriculum alignment verified programmatically (`npm run eval`); requires independent human teacher rubric sign-off per item. |
| **EV-03** | Student & QA problem reporting schema (`reportTaskProblem`) and admin draft review queue (`IngestedDraftQuestion`). | `src/lib/task-schemas.ts`, `src/components/admin/AdminWorkspaceView.tsx` | **1. Existing documented evidence** | Issue-reporting plumbing existed, without severity classification (`Critical..Low`), immutable original comment protection, or re-validation workflow. |
| **EV-04** | Project owner confirmed **2–3 real teachers are available** and have reviewed **both educational content and overall application/learning experience**. | Project-owner explicit statement (2026-12-26) | **2. Owner-reported information** | Confirmed qualitatively by founder; exact reviewer names, dates, subjects, item ratings, and approvals cannot be assumed or fabricated. |
| **EV-05** | Informal/verbal teacher impressions & manual reviews conducted prior to structured software logging. | Project-owner context | **3. Verbal feedback requiring written confirmation** | **NEVER converted into written endorsements.** Must be entered as formal written rubric records under `/teacher-validation` with explicit attribution consent. |
| **EV-06** | Structured Teacher Validation platform modules (`/teacher-validation`, `/admin?tab=teacher-validation`, `src/lib/teacher-validation.ts`, `firestore.rules`). | New framework (`2026-12-26`) | **4. Newly collected evidence (Framework Active)** | Live digital collection schema enabled; currently starts at **0 formalized digital submissions** until the 2–3 real teachers submit reviews. |
| **EV-07** | Signed teacher credentials/consent profiles (`tchr_01..03`), completed `A–J` content rubric sheets, live-tested 13-criterion app reviews, unique `ISS-...` logs, dual-teacher overlap sheets, and signed re-validation records. | Pending real teacher entries | **5. Missing evidence** | Kept honestly at `0` in public summaries (`Zero Fake Reviews`) and requested directly from the 2–3 real teachers via the live portal. |

---

## Non-Fabrication Guarantee
Per Section 1 & Section 11 of the Teacher Validation Specification:
- No verbal impression (`EV-05`) is converted into a written quote or institutional seal.
- No placeholder teacher names, schools, teaching years, or simulated 5/5 approvals are seeded into local storage or Firestore.
