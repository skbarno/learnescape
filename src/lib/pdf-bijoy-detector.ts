/**
 * Bangladesh Textbook PDF & Bijoy Legacy Encoding Detector + Ingestion Pre-Processor.
 * Detects corrupted ANSI/Bijoy strings commonly present in government/NCTB PDF text layers
 * so the Admin pipeline automatically switches to Vision Page-Image OCR to produce clean Unicode Bangla + LaTeX.
 */

export interface BijoyDetectionReport {
  hasCorruptBijoyText: boolean;
  confidencePct: number;
  banglaUnicodeRatio: number;
  legacyGlyphHits: number;
  recommendationBn: string;
  recommendationEn: string;
}

const BIJOY_LEGACY_MARKERS = [
  "Avgvi",
  "evsjv",
  "‡kÖ",
  "cÖ",
  "weÁ",
  "Aa¨vq",
  "MwZ",
  "‡eM",
  "mgxKiY",
  "Š",
  "‡",
  "‰",
  "¨",
  "©",
  "ª",
];

/**
 * Inspects extracted PDF text strings and flags whether it contains unreadable Bijoy/ASCII font encodings
 * instead of clean Unicode Bengali (`U+0980`..`U+09FF`).
 */
export function detectLegacyBijoyGarbage(sampleText: string): BijoyDetectionReport {
  const trimmed = sampleText.trim();
  if (!trimmed) {
    return {
      hasCorruptBijoyText: false,
      confidencePct: 0,
      banglaUnicodeRatio: 0,
      legacyGlyphHits: 0,
      recommendationBn: "ফাইলে কোনো টেক্সট পাওয়া যায়নি; সরাসরি পেজ-ইমেজ ভিশন ওসিআর ব্যবহার করুন।",
      recommendationEn: "No selectable text found (scanned PDF). Route directly to Page-Image Vision OCR.",
    };
  }

  let banglaCount = 0;
  for (const ch of trimmed) {
    const code = ch.charCodeAt(0);
    if (code >= 0x0980 && code <= 0x09ff) {
      banglaCount += 1;
    }
  }

  const banglaUnicodeRatio = Number((banglaCount / Math.max(1, trimmed.length)).toFixed(3));
  let legacyGlyphHits = 0;
  for (const marker of BIJOY_LEGACY_MARKERS) {
    if (trimmed.includes(marker)) legacyGlyphHits += 1;
  }

  // Flag if legacy Bijoy signatures appear OR lots of Latin/extended symbols without real Unicode Bangla
  const hasCorruptBijoyText = legacyGlyphHits >= 2 || (trimmed.length > 40 && banglaCount === 0 && /[‡Š‰¨©ª`~^]/.test(trimmed));
  const confidencePct = Math.min(99, legacyGlyphHits * 22 + (hasCorruptBijoyText ? 25 : 0));

  return {
    hasCorruptBijoyText,
    confidencePct,
    banglaUnicodeRatio,
    legacyGlyphHits,
    recommendationBn: hasCorruptBijoyText
      ? "সতর্কতা: এই পিডিএফে পুরনো বিজয় (Bijoy ANSI) এনকোডিং পাওয়া গেছে। টেক্সট কপি করলে ভেঙে যাবে, তাই স্বয়ংক্রিয়ভাবে পেজ-ইমেজ ভিশন OCR চালু করা হয়েছে।"
      : banglaUnicodeRatio > 0.15
      ? "বিশুদ্ধ ইউনিকোড বাংলা শনাক্ত হয়েছে। সরাসরি চাঙ্ক ও সূচকে যুক্ত করা যাবে।"
      : "ইংরেজি বা গাণিতিক টেক্সট শনাক্ত হয়েছে (OpenStax / English Version উপযোগী)।",
    recommendationEn: hasCorruptBijoyText
      ? "Detected legacy Bijoy ANSI glyph corruption. Bypassing raw PDF text layer and routing pages to Vision OCR for clean Unicode Bangla + LaTeX."
      : banglaUnicodeRatio > 0.15
      ? "Clean Unicode Bengali verified. Ready for semantic chunking & question drafting."
      : "Clean English / STEM text verified. Ready for indexing.",
  };
}

export interface IngestedDraftQuestion {
  id: string;
  sourceDoc: string;
  classNumber: number;
  pageNumber: number;
  promptBn: string;
  promptEn: string;
  status: "pending_review" | "approved" | "rejected";
}

const DRAFT_QUEUE_KEY = "learnescape_admin_draft_questions_v1";

export function loadDraftQuestionQueue(): IngestedDraftQuestion[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DRAFT_QUEUE_KEY);
    return raw ? (JSON.parse(raw) as IngestedDraftQuestion[]) : [];
  } catch {
    return [];
  }
}

export function saveDraftQuestionQueue(items: IngestedDraftQuestion[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DRAFT_QUEUE_KEY, JSON.stringify(items.slice(0, 60)));
  } catch {
    // ignore
  }
}
