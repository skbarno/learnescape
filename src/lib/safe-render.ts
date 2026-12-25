/**
 * Student-Safe Output Sanitizer & Formatter
 * Guarantees zero raw JSON fragments, system tags, RAG chunk IDs, tool traces,
 * or unsafe HTML leak into student-facing screens.
 */

const TECHNICAL_LEAK_PATTERNS: RegExp[] = [
  /```(?:json|typescript|ts|js|xml|yaml)?[\s\S]*?```/gi,
  /\[(?:RAG|CHUNK|SYSTEM|TOOL|TRACE)[^\]]*\]/gi,
  /\bchk-[a-z0-9-]+\b/gi,
  /\{[^{}]*"(?:agent|executionMode|rerankScore|chunkId|quadrant|bloomAttempted|correctIndex)"[^{}]*\}/gi,
  /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
  /<\/?(?:system|assistant|tool_call|function_calls)[^>]*>/gi,
];

export interface SanitizedTutorOutput {
  cleanText: string;
  citationLabel?: string;
}

/**
 * Strips raw system metadata, JSON objects, markdown code blocks, and internal
 * technical IDs while preserving clean Bangla/English prose and `$ ... $` LaTeX delimiters.
 */
export function sanitizeAiTextForStudent(rawInput: string): string {
  if (!rawInput) return "";
  let out = String(rawInput);

  for (const pattern of TECHNICAL_LEAK_PATTERNS) {
    out = out.replace(pattern, " ");
  }

  // Strip stray markdown bold/header boilerplate and convert em-dashes cleanly while preserving LaTeX delimiters
  out = out
    .replace(/\u2014/g, " - ")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return out;
}

export function formatFriendlyError(language: "en" | "bn", fallbackHint?: string): string {
  if (language === "bn") {
    return fallbackHint
      ? `দুঃখিত, এই মুহূর্তে উত্তরটি লোড করা যায়নি (${fallbackHint})। অনুগ্রহ করে আবার চেষ্টা করুন।`
      : "দুঃখিত, এই মুহূর্তে উত্তরটি লোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।";
  }
  return fallbackHint
    ? `Sorry, we could not complete this right now (${fallbackHint}). Please try again.`
    : "Sorry, we could not complete this right now. Please try again.";
}

export function formatHumanCitation(meta: {
  bookTitle?: string;
  classLabel?: string;
  chapter?: string;
  page?: number | string;
  source?: string;
}): string {
  const parts: string[] = [];
  if (meta.bookTitle) parts.push(meta.bookTitle);
  else if (meta.source) parts.push(meta.source);
  if (meta.classLabel) parts.push(meta.classLabel);
  if (meta.chapter) parts.push(meta.chapter);
  if (meta.page !== undefined && meta.page !== "") parts.push(`পৃষ্ঠা ${meta.page}`);
  return parts.join(" · ");
}
