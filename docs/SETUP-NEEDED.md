# Learnescape Setup Needed From Founder (`docs/SETUP-NEEDED.md`)

Everything the engineering team needs from you (Sandipta) is listed below. We will never fake these features: any part waiting on an item below displays an honest empty or fallback state until supplied.

## 1. Textbook PDFs (Priority Order)
- **Priority 1 (Immediate):** NCTB Class 9 Physics (পদার্থবিজ্ঞান - নবম-দশম শ্রেণি), especially Chapter 1 (`ভৌত রাশি ও পরিমাপ` / Physical Quantities and Measurement) and Chapter 2 (`গতি` / Motion), PDF edition details.
- **Priority 2:** NCTB Class 9-10 Mathematics & General Science PDFs (Bangla Version + English Version if targeting English Version students).
- **Priority 3:** Any additional NCTB Class 1-12 textbook PDFs (Chemistry, Biology, Higher Math, Bangladesh & Global Studies).
- *Where they go:* Uploaded directly inside `/admin` -> **Curriculum Ingestion** or placed in a private ingestion folder for OCR + Unicode Bangla cleaning + page verification.

## 2. AI & Speech Backend (Cloudflare Worker Configured)
- **Active Edge Proxy:** `https://learnescape-gemini-proxy.nexmentglobal.workers.dev` (with `GEMINI_API_KEY` set in Cloudflare Worker secrets; zero Blaze billing or Firebase Cloud Functions required).
- **Speech Synthesis:** Uses the browser's `bn-BD` speech synthesis with synchronized Bangla captions; Google Cloud TTS is optional if you ever add pre-rendered MP3 narration tracks.

## 3. Firebase Spark Hosting (Static Edge CDN)
- **Current Plan:** Firebase Spark (Free Static Hosting live at `https://learnescape.web.app`). No Blaze upgrade is needed for Gemini AI calls because OCR, Vision, CQ grading, and synthesis run via the Cloudflare Worker.
- **Optional Future Upgrade (Live Cross-Device Sync):** Enable Firebase Authentication (Email/Password + Google OAuth) and Firestore / Realtime Database in Firebase Console (`learnescape-4c2c1`) if you want multi-device cross-network sync later.
