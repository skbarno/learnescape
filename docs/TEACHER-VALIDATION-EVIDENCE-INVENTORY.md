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
| **EV-06** | Structured Teacher Validation platform modules (`/teacher-validation`, `/admin?tab=teacher-validation`, `src/lib/teacher-validation.ts`, `firestore.rules`). | Synced live in Cloud Firestore (`teacher_validation_public/summary`, `2026-12-25T21:34:43Z`) | **4. Newly collected evidence (Live Verified Sync)** | **`6` participating reviewer records**, **`7` Content Reviews (`A–J`)**, **`1` App Experience Review (`6/6` features tested)**, **`1` overlapping item (`100%` exact/within-1 agreement)**, **`27` tracked issues (`4` Critical open)** synced cleanly across devices. |
| **EV-07** | Issue resolution & independent teacher re-validation (`Fixed -> Awaiting re-validation -> Verified after correction`). | Pending Admin resolution (`issuesResolvedCount = 0`) | **5. Missing evidence** | Issues are transparently logged in Firestore (`27` open, including `4` Critical); admin triage, content corrections, and teacher re-validation sign-offs remain pending (`0` resolved / verified so far). |

---

## Non-Fabrication Guarantee
Per Section 1 & Section 11 of the Teacher Validation Specification:
- No verbal impression (`EV-05`) is converted into a written quote or institutional seal.
- No placeholder teacher names, schools, teaching years, or simulated 5/5 approvals are seeded into local storage or Firestore.
