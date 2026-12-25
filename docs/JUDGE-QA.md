# International AI Builders Congress 2026: Judge Q&A Prep (`docs/JUDGE-QA.md`)

15 tough technical, product, AI-safety, and commercial questions judges are likely to ask, answered strictly from what is implemented in the codebase today.

---

### 1. Is this just a ChatGPT/Gemini wrapper with nice CSS?
No. Even when disconnected from any external LLM, the core pipeline runs deterministically in TypeScript: 4-probe diagnostic profiling, 4-quadrant Bloom + response-latency state transitions (`fast_correct`, `slow_correct`, `fast_wrong_slip <= 3500ms`, `slow_wrong_gap > 3500ms`), custom textbook chunking, sparse vector + cosine + overlap re-ranking retrieval, and an explicit abstention threshold (`0.14`). Every question displays `"Why this question?"` and logs the exact agent trace.

### 2. How do you guarantee the AI does not hallucinate curriculum facts?
Every tutor turn retrieves chunks from `INITIAL_CURRICULUM_INDEX` tagged with `subject`, `grade`, `chapter`, `topic`, `source` (OpenStax CC BY 4.0 or NCTB), and `license`. If the top re-ranked similarity score falls below `ABSTENTION_THRESHOLD = 0.14`, `runRetrieverAgent` sets `grounded = false` and returns an explicit abstention message instead of generating a plausible guess.

### 3. Why separate static hosting from AI execution? Are your API calls actually server-side?
Firebase Spark hosts our static Next.js export (`out/`) on global CDN, while all server-side Gemini inference, multimodal Khata Vision, Bijoy Page OCR, CQ rubric grading, and anti-cheat validation execute on our Cloudflare Worker at `https://learnescape-gemini-proxy.nexmentglobal.workers.dev` where `GEMINI_API_KEY` stays encrypted in Cloudflare Secrets (no Blaze billing needed). If the network/Worker is offline, `src/lib/server-client.ts` transparently runs deterministic RAG & `mathjs` fallback instead of faking prose.

### 4. How do you measure real score improvement rather than test memorization?
Pre-Test Form A and Post-Test Form B use distinct question variants (`variant: "pre"` vs `variant: "post"`) covering different numerical scenarios per topic. Improvement is measured via normalized learning gain `g = (post - pre) / (100 - pre)`, alongside time on task and hint usage.

### 5. Are those benchmark gains on your Impact tab real classroom students?
No, and we never present them as real classroom data. The simulated cohort benchmark (`30` deterministic learners, `8` turns each, adaptive vs fixed Bloom 3) sits inside a clearly separated amber card labeled `"Simulated Cohort Evaluation (Not Real Student Data)"`. Real learner pilot data sits separately under `"Real Learner Measurement"` with sample size `N`, cohort join codes, CSV export, and a `"Not enough data yet"` state until a user completes both Pre-Test and Post-Test.

### 6. Why track response latency instead of just correctness?
A student clicking an incorrect answer in `2.1 seconds` has likely committed a rapid guess or reading slip; immediately dropping their difficulty wastes time and causes boredom. A student spending `24 seconds` and still getting it wrong has a genuine conceptual gap requiring step-down difficulty and a remedial OpenStax/NCTB passage. Our `DifficultyControllerAgent` models all 4 accuracy x latency quadrants explicitly.

### 7. What happens if a student enters their email, phone number, or a prompt injection?
`runGuardrailAgent` runs before retrieval and server submission. It scans and redacts email addresses (`[REDACTED_EMAIL]`) and phone numbers (`[REDACTED_PHONE]`), and blocks prompt-injection markers such as `"ignore previous instructions"`, `"system prompt"`, `"jailbreak"`, or `<script` tags, recording the flag inside the visible Agent Execution Trace.

### 8. How do you protect minor student privacy and data sovereignty?
Each learner's semantic profile and episodic attempt history sit in cleanly scoped storage, separated from synthetic demo profiles. On `/app/tutor` (Memory tab) and `/security`, learners can inspect every recorded mastery weight and attempt, export full JSON, or execute a two-click `Delete My Data`. Production Firebase Functions/Firestore deployment stays isolated with minimal telemetry (handle + grade + curriculum mastery, no national IDs or unnecessary PII) and minor parental-consent notices on signup and `/security`.

### 9. What security controls are live today vs still needing backend provisioning?
Honest breakdown on `/security`: input sanitization/PII redaction, role-guarded UI shells (`AppShell` `allowedRoles` + admin email check `contactsandipta@gmail.com`), synthetic vs real memory isolation, export/delete controls, and the live Cloudflare Edge Worker Gemini proxy (`https://learnescape-gemini-proxy.nexmentglobal.workers.dev`) are active in the repo. Cross-device persistent Firestore ACL rules only require attaching a live database project.

### 10. How did you handle Bangla vs English parity and bias checks?
Our CLI verification script (`npm run eval`) and `runBilingualParityAudit()` verify 100% EN/BN field parity across all `19` questions in `QUESTION_BANK` (`promptEn`/`promptBn`, `options`/`optionsBn`). Speech coaching uses Web Speech API (`bn-BD` / `en-US`) with a clean text fallback when speech synthesis or recognition is unavailable on a browser.

### 11. What datasets are actually wired vs referenced?
- **Wired in-repo RAG:** OpenStax University Physics & Chemistry (`CC BY 4.0`) + NCTB Physics/Chemistry reference material.
- **Wired curriculum tree & risk heuristic:** Khan Academy-style prerequisite DAG (`TOPIC_GRAPH`) and UCI Student Performance weighted heuristic (`studytime`, `past_failures`, `absences`, `response_latency`, `accuracy` in `computeUciRiskProfile`, explicitly labeled as heuristic prior to institutional cohort calibration).
- **Wired runtime / external lookup:** ArXiv API concept lookup (`career` / research enrichment) and Mozilla Common Voice speech-rate/ESL acoustic alignment metadata for Bangla-accented coaching.

### 12. Why keep the 3D arena if the core challenge is AI Teacher?
The 3D single-player arena (`MixamoCharacterLoader` + `ArenaGame3D`) acts strictly as an optional engagement layer rather than a distraction. In Phase 2, we rewired `EscapeClient.tsx` via `enrichEscapeRoomFromAdaptiveEngine` so arena chambers pull live questions matched to the student's current Bloom level from `LearnerMemory`, and we trimmed unfinished multiplayer/coin-shop bloat.

### 13. What happens on weak competition hall Wi-Fi during judging?
`/demo` contains zero 3D/GLB downloads (`< 200 KB` JS chunk), pre-renders statically on Firebase CDN, and executes adaptive loop, RAG retrieval, normalized gain calculation, and guardrails locally without requiring high bandwidth or live external API calls.

### 14. How do administrators and parents keep oversight without losing control to black-box AI?
Administrators on `/admin` monitor EN/BN parity audits, curriculum ingestion queues (including Bijoy encoding checks), and student-flagged `"Report a problem"` queues, while every adaptive turn prints an audit trail (`Why this question?` + `AgentTracePanel`). Parents can toggle the plain-language Weekly Summary in `/app/progress`, and students play safely with zero stranger free-text chat, zero real-money spending, and a 60-minute play break suggestion.

### 15. How does Learnescape make money and scale beyond this hackathon?
Freemium B2C for self-learners paired with B2B seat licensing for Bangladeshi SSC/HSC coaching centers and secondary schools wanting automated Pre/Post gain tracking. Static Spark CDN + Cloudflare Workers edge caching + dense curriculum chunking keep infrastructure costs minimal as new OpenStax/NCTB subjects are added.
