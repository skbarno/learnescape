# Verified Curriculum Coverage & RAG Matrix (`docs/aibc/CURRICULUM_COVERAGE_MATRIX.md`)

**Rule Enforced:** Never advertise complete Class 1–12 built-in curriculum coverage when only curated STEM modules are indexed. Both `/` (`HomeView.tsx`) and `/data` (`DataLineageView.tsx`) display this exact boundary cleanly.

---

## Exact Verified Curriculum Matrix

| Class | Subject | Chapters / Modules | Topic IDs (`TOPIC_GRAPH`) | Source Document & License | Indexed Chunks | Retrieval Test & Quality | Coverage Status |
|---|---|---|---|---|---:|---|---|
| **Class 9–10 (SSC)** | Physics | Ch. 1 (`Physical Quantities`), Ch. 2 (`Motion`), Ch. 4 (`Work, Power & Energy`) — Interactive 3D Escape Labs; **Ch. 1–13 Full Textbook RAG Index** | `phy-kinematics`, `phy-work-energy`, `phy-waves-optics` | NCTB Secondary Physics 2026 Revised Edition (`nctb.gov.bd`) + OpenStax Physics Vol. 1 & 3 (**CC BY 4.0**) | **`1,366` OCR Chunks** (`public/data/nctb-physics-index.json`) + Core client chunks | **`29 / 30` (`96.7%`)** top-3 hit rate (`docs/RAG-REPORT.md`); live Worker `/rag-search` returned `Ch. 3 p. 76` (`score = 0.4495`) | **Flagship Ready + Full-Book RAG Verified** |
| **Class 9–10 (SSC)** | Chemistry | Ch. 5 (`Chemical Bonds`) interactive 3D module + Atomic/Bonding/Stoichiometry RAG | `chem-atomic`, `chem-bonding`, `chem-stoichiometry` | NCTB Secondary Chemistry + OpenStax Chemistry 2e (**CC BY 4.0**) | **`6` curated topic chunks** (`12` total core client chunks, `19` curated items) | **`100%` EN/BN parity** (`npm run eval`); grounded citations + `0.14` off-topic abstention (`npm run test:aibc`) | **Flagship Chemistry Core Ready** |
| **Class 1–8** | Primary & Junior Subjects | `0` pre-loaded textbook chapters (`getSubjectsForClass` returns `[]`) | Dynamic per student upload | Student-uploaded PDF / Book photos | Generated per session via Worker `/analyze-upload` | Custom PDF-to-3D generation verified in Playwright Test `#4` (`11.6s`) | **Custom Upload Supported (`0` built-in books)** |
| **Class 11–12 & Global Exams** | HSC, Admission, IELTS, SAT, Any Book | `0` pre-loaded built-in textbooks | Dynamic per student upload / prompt | Student-uploaded PDF / Notes / Prompt | Generated per session via `/generate-game` | Playable 5-station 3D blueprint with citations & mathjs | **Custom Upload Supported (`0` built-in books)** |
