# Security, Firebase Auth & Gemini Cloud Privacy Review (`docs/aibc/GEMINI_PRIVACY_AND_CLOUD_REVIEW.md`)

**Audit Date:** 2026-12-25 | **Rule:** Never claim Zero Data Retention (ZDR) or OAuth protections without verifying actual provider configuration & terms.

---

## 1. Live Firebase Auth & Hosting Configuration Inspected (Fact Check)

Direct read-only probe of Firebase Identity Toolkit (`getProjectConfig` for project `learnscape-4c2c1` / `540986180488`) executed on `2026-12-25`:
- **Firestore Security Rules (`firestore.rules`):** Active capability-bearer rules protecting `multiplayer_rooms` & `friend_invites` (denies `list` and `delete`; validates schema sizes and state transitions; default deny on all other collections).
- **Firebase Auth Web SDK Code (`src/lib/firebase-client.ts`, `auth-context.tsx`):** Now wired to real `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`, and `deleteUser` (cleanly reporting errors if providers are inactive).
- **CONFIRMED CONSOLE BLOCKERS (`Category B — Requires Owner Firebase Console Access`):**
  1. `authorizedDomains` currently includes `localhost` and `learnescape-4c2c1.web.app` / preview domains, **but does NOT include `learnescape.web.app`**! Adding `learnescape.web.app` in *Firebase Console -> Authentication -> Settings -> Authorized domains* is mandatory for OAuth popups on the primary domain.
  2. `idpConfig` is currently absent on `getProjectConfig`, confirming **Google Sign-In / Email providers are not yet toggled ON** inside Firebase Console. Until enabled, client demo accounts and `/admin` routes remain **non-authoritative client-side controls**.
  3. **Anonymous Auth** is disabled (documented in `firestore.rules` lines 8–10).

---

## 2. Gemini API Data-Processing & Privacy Audit (Google AI Terms Review)

Inspected current live Worker configuration (`cloudflare/worker.js` + `GET /health`):
- **Current Provider Configuration Observed:** Cloudflare Worker (`learnescape-gemini-proxy`) authenticates against the standard **Google AI Studio (`generativelanguage.googleapis.com/v1beta`) API key** (`GEMINI_API_KEY` stored securely as an encrypted Worker secret).
- **Data-Handling Reality (Honest Disclosure — NO Fake ZDR Claim):**
  - Under Google Gemini API Additional Terms of Service: on the **Unpaid / Free Tier**, prompts and uploaded images may be logged/used by Google reviewers and model-improvement pipelines (explicitly NOT safe for unredacted minors' personal data or confidential school records).
  - Under the **Paid Tier** (`Cloud Billing` linked to the Gemini API project) or **Google Cloud Vertex AI (`Data Governance` / Zero Data Retention)**: Google does NOT use prompts/responses to train models.
- **Required Pre-School Production Action (`Category B — Requires Owner Billing Authorization`):**
  1. Link an active Cloud Billing account to the Worker's Gemini API key project (or migrate Worker upstream URL to Vertex AI `us-central1` / `asia-south1` endpoint with DPA signed).
  2. Keep existing client + Worker PII/NID redaction (`[REDACTED]`) active as defense-in-depth so sensitive identifiers never leave the browser even after Paid Tier upgrade.
