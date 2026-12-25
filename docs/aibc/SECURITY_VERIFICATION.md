# Security, Privacy, Auth & Khata Reliability Verification (`docs/aibc/SECURITY_VERIFICATION.md`)

**Verification Date:** 2026-12-25 (Executed against live `https://learnescape.web.app/` & Cloudflare Worker)

---

## 1. Authentication & Authorization Audit Results

| Check | Status | Observed Evidence | Production Limitation / Owner Requirement |
|---|---|---|---|
| **Unauthenticated `/admin` Guard (`Test #9`)** | **PASS (Client Guard)** | Redirected/blocked cleanly (`সাইন ইন` / `Log in` prompt shown) | Client route guard prevents casual navigation in static export. |
| **Student Role `/admin` Block (`Test #9`)** | **PASS (Client Guard)** | Signed-in `@tanvir_09` navigating to `/admin` blocked with `প্রবেশাধিকার সীমিত` | **Non-authoritative client check** in static export; `isServerAuthorizedAdmin: false` clearly displayed on `/admin`. |
| **Session Expiration (`12h` TTL, `Test #9`)** | **PASS** | Setting `sessionExpiresAt = now - 60s` triggered auto-logout on reload (`সাইন ইন` shown) | Protects stale shared-device browser sessions. |
| **Salted Local Credential Digest** | **PASS (Live `/signup`)** | `localStorage["l2s_registered_accounts"]` stores 256-round `salt` + `passwordHash`; zero plaintext password | Fallback only until Console Auth providers are enabled. |
| **Account & Data Deletion** | **PASS (Live `/security`)** | `Delete Account` removed registered record & active session cleanly (`0` console errors) | Includes `deleteFirebaseAuthUser()` SDK hook. |
| **Firebase Console Google OAuth (`learnescape-4c2c1`)** | **PASS (Live OAuth Verified)** | `getProjectConfig` confirms `learnescape.web.app` in `authorizedDomains`, and live Playwright check on `/login` launched `accounts.google.com` OAuth cleanly (`0` errors) | Server-side Custom Claims (`admin: true`) & Email/Password Console toggle remain recommended before full school multi-admin deployment. |

---

## 2. AI Guardrails, Minors Privacy & Worker Security
- **API Key Isolation:** Repo secret grep clean; `GEMINI_API_KEY` runs exclusively inside Cloudflare Worker (`GET /health` `llmConfigured: true`, `43ms`).
- **Rate Limits & PII Redaction:** Worker enforces `25 req/min` IP, `15 req/min` user, `1,200/day` cap; runtime `test:aibc` confirmed email, BD phone, and 13-digit NID redaction + prompt-injection blocking.
- **Off-Topic Abstention:** Live Worker `POST /rag-search` on `"chocolate cake"` returned `hits: 0, score: 0` in `11ms`.
- **Gemini Provider Data Terms:** Currently Free Tier (`ai.google.dev` terms apply). **Do NOT claim Zero Data Retention** until owner links Paid Cloud Billing / Vertex AI ZDR + signed DPA (`GEMINI_PRIVACY_AND_CLOUD_REVIEW.md`).

---

## 3. Khata Vision Confusion Matrix & Image Preprocessing (`Phase 5.D`)
- **Client Preprocessing (`Chamber4KhataVision.tsx`):** Canvas inspects resolution (`>= 120x80`) & pixel luminance contrast spread (`>= 15/255`), rejecting blank/dark illegible uploads before grading (`Confidence: 18%`, flagged for teacher verification).
- **Deterministic Symbolic Metrics (`25` plates `khata_01..25`):** `TP: 15, FP: 0, TN: 10, FN: 0` -> **`100%` Exact-Match Accuracy, `100%` Precision, `100%` Recall, `0%` FAR, `0%` FRR**.
- **Live Worker `/vision-grade` (`12` stratified plates, `2,786ms` avg):** `TP: 5, FP: 0, TN: 7, FN: 0` -> **`100%` Exact-Match Accuracy, `100%` Precision, `100%` Recall, `0%` FAR, `0%` FRR**, `0` unparsed responses (`mathjs` hybrid verifier remains active for Bangla numeral & symbolic checks). Real smartphone pupil photos remain **Category C/D pending**.
