# Security, Minors' Privacy & Responsible AI Audit (`docs/aibc/SECURITY_AUDIT.md`)

**Date:** 2026-12-25 | **Launch Gate Classification:** Mandatory Protection Audit  

---

## 1. Verified Protections Implemented

| Control Area | Verification Method & Result | Details Inspected |
|---|---|---|
| **LLM API Secret Isolation** | File scan across `src/`, `cloudflare/`, `public/`, `docs/`, `mcp/`, `scripts/` + Worker `/health` (`llmConfigured: true`) | Zero `GEMINI_API_KEY` strings in repo or built `out/` bundle. Only `NEXT_PUBLIC_FIREBASE_API_KEY` (public Web SDK identifier in `firebase-client.ts`) is shipped client-side. |
| **Client Credential Digest Hygiene** | Live Playwright verification on `https://learnescape.web.app/signup` | **Fixed in Phase 2:** Replaced plaintext password persistence in `localStorage["l2s_registered_accounts"]` with 256-round salted digest (`salt` + `passwordHash`). Verified plaintext password string is absent after signup. |
| **Under-13 Consent & Data Minimization** | Code inspection + live `/signup` test (`SignupView.tsx`, `auth-context.tsx`) | Under-13 checkbox mandates parental consent checkbox before registration succeeds; persists `isUnder13` & `parentalConsentAccepted`. Leaderboards publish `@username` pseudonyms only (no real names, zero stranger free-text chat). |
| **Data Portability & Right to Erasure** | Live Playwright verification on `/security` (`Delete Account` & `Delete Stored Memory`) | Users can export learning memory as JSON, wipe local memory (`learnescape_real_memory_v1`), or execute `deleteAccount()` erasing session + registration records cleanly. |
| **Prompt Injection & PII Scrubbing** | Runtime tests (`npm run test:aibc`) + `cloudflare/worker.js` inspection | Redacts email addresses, BD mobile numbers (`+8801...`), and `10/13/17`-digit NID patterns before model calls; blocks prompt-injection phrases (`ignore previous instructions`, `system prompt`, `<script`) and unsafe queries. |
| **Firestore Security Rules** | Static inspection of `firestore.rules` (`218` lines) | Collection `list` and `delete` explicitly denied on `multiplayer_rooms` & `friend_invites` (capability-bearer get by exact ID only); bounded field schemas (`players <= 8`, `messages <= 40`); default deny `match /{document=**}`. |

---

## 2. Transparent Security & Data-Processing Limitations (Must Be Known Before Institutional Rollout)

1. **Client Demo Auth & Client Admin Governance:** Because Firebase Anonymous Auth and OAuth providers are disabled/unbound on the current static deployment, email login/signup (`auth-context.tsx`) and `/admin` (`docs-cms.ts`) execute on client browser storage. They are explicitly marked as **non-authoritative demonstration controls** rather than server-verified RBAC.
2. **Third-Party AI Provider Data-Processing Terms (Gemini Free Tier Disclosure):** Currently, Cloudflare Worker calls Gemini Free Tier for low-cost Congress evaluation. Per Google AI Studio Free Tier terms, unpaid tier prompts may be reviewed/used by Google for product improvement. **Mandatory Pre-School Launch Action:** Upgrade billing project to Paid Tier / Vertex AI with Zero Data Retention (ZDR) + signed DPA before transmitting real minors' uploads or cohort records at scale.
3. **Rule Execution Testing:** `firestore.rules` schema transitions were verified statically by inspection and cross-browser multiplayer integration test; Firebase Rules Emulator unit tests were not executed locally in this environment.
