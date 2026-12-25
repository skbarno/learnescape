/**
 * Client wrapper for the Learnescape Cloudflare Worker Gemini Proxy.
 * Sends OCR, handwritten Khata grading, CQ grading, tutor synthesis,
 * custom game planning, and answer validation to the Cloudflare Edge Worker
 * while strictly keeping GEMINI_API_KEY off the client and falling back honestly offline.
 */

export interface ServerTutorResponse {
  mode: "server" | "local_grounded";
  answer?: string;
  notice?: string;
  friendlyBn?: string;
}

export interface WorkerAuditSummary {
  reachable: boolean;
  daily?: { day: string; count: number };
  rateLimits?: { ipPerMin: number; userPerMin: number; dailyCap: number };
  recentEvents: {
    ts: string;
    route: string;
    modelUsed: string;
    status: number;
    latencyMs: number;
    cacheHit: boolean;
    piiStrippedCount: number;
  }[];
}

export interface WorkerRagHit {
  id: string;
  chapterNumber: number;
  chapterTitleBn: string;
  section: string;
  bookPage: string;
  editionYear: number;
  score: number;
  text: string;
}

export const CLOUDFLARE_WORKER_URL = "https://learnescape-gemini-proxy.nexmentglobal.workers.dev";

const API_BASE =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_BASE) || CLOUDFLARE_WORKER_URL;

export async function checkBackendHealth(): Promise<{
  reachable: boolean;
  llmConfigured: boolean;
  statusText: string;
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) {
      return {
        reachable: false,
        llmConfigured: false,
        statusText: `Cloudflare Worker returned HTTP ${res.status}; running local grounded fallback.`,
      };
    }
    const json = await res.json();
    return {
      reachable: true,
      llmConfigured: Boolean(json.llmConfigured),
      statusText: json.llmConfigured
        ? `Cloudflare Worker AI Gateway Active (${json.model || "Stable Gemini Flash"} · Daily ${json.dailyUsed ?? 0}/${json.dailyCap ?? 1200})`
        : "Cloudflare Worker reachable without GEMINI_API_KEY secret; using local fallback.",
    };
  } catch {
    return {
      reachable: false,
      llmConfigured: false,
      statusText:
        "Cloudflare Worker unreachable (offline/network error): running deterministic curriculum RAG & rubric checks.",
    };
  }
}

export async function fetchWorkerAuditLogs(): Promise<WorkerAuditSummary> {
  try {
    const res = await fetch(`${API_BASE}/audit-logs`, {
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return { reachable: false, recentEvents: [] };
    const data = await res.json();
    return {
      reachable: true,
      daily: data.daily,
      rateLimits: data.rateLimits,
      recentEvents: Array.isArray(data.recentEvents) ? data.recentEvents : [],
    };
  } catch {
    return { reachable: false, recentEvents: [] };
  }
}

export async function queryWorkerRagIndex(query: string, topK = 3): Promise<{
  grounded: boolean;
  hits: WorkerRagHit[];
}> {
  try {
    const res = await fetch(`${API_BASE}/rag-search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, topK }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { grounded: false, hits: [] };
    const data = await res.json();
    return {
      grounded: Boolean(data?.grounded),
      hits: Array.isArray(data?.hits) ? data.hits : [],
    };
  } catch {
    return { grounded: false, hits: [] };
  }
}

export async function requestServerTutorSynthesis(payload: {
  query: string;
  passages: { id: string; title: string; source: string; text: string }[];
  language: "en" | "bn";
  userHandle?: string;
  demoMode?: boolean;
}): Promise<ServerTutorResponse> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    const res = await fetch(`${API_BASE}/tutor`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(payload.userHandle ? { "X-Learnescape-User": payload.userHandle } : {}),
        ...(payload.demoMode ? { "X-Learnescape-Demo": "true" } : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        mode: "local_grounded",
        friendlyBn: data?.friendlyBn,
        notice:
          data?.friendlyBn ||
          `Cloudflare Gemini proxy unavailable (HTTP ${res.status}): displaying grounded textbook passages directly.`,
      };
    }
    if (!data?.answer) {
      return {
        mode: "local_grounded",
        notice: data?.notice || "Worker returned fallback signal; displaying grounded citations.",
      };
    }
    return {
      mode: "server",
      answer: data.answer,
      notice: data.cached ? "Cached Cloudflare Edge Gemini response" : "Live Gemini via Cloudflare Worker",
    };
  } catch {
    return {
      mode: "local_grounded",
      friendlyBn: "এই মুহূর্তে এআই সার্ভারটি ব্যস্ত বা অফলাইন আছে; নিচে পাঠ্যবইয়ের নির্ভরযোগ্য অংশ দেখানো হলো।",
      notice:
        "Cloudflare Worker unreachable: showing grounded OpenStax/NCTB passage citations locally.",
    };
  }
}

export async function requestServerVisionGrade(payload: {
  stepsText: string[];
  problemTitle: string;
  hasImageUpload: boolean;
  imageBase64?: string;
}): Promise<{
  mode: "server" | "local_grounded";
  feedback?: string;
  notice: string;
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 22000);
    const res = await fetch(`${API_BASE}/vision-grade`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      return {
        mode: "local_grounded",
        notice: `Vision Worker HTTP ${res.status}: graded deterministically using line-by-line symbolic rubric.`,
      };
    }
    const data = await res.json();
    if (data?.mode === "server" && data?.feedback) {
      return {
        mode: "server",
        feedback: data.feedback,
        notice: "Graded by Gemini Vision via Cloudflare Worker.",
      };
    }
    return {
      mode: "local_grounded",
      notice: data?.notice || "Vision secret missing on Worker: graded deterministically via step rubric.",
    };
  } catch {
    return {
      mode: "local_grounded",
      notice: "Cloudflare Worker unreachable: graded deterministically via line-by-line algebraic rubric.",
    };
  }
}

export async function requestServerPageOcr(payload: {
  fileName: string;
  imageBase64?: string;
  rawText?: string;
}): Promise<{
  mode: "server" | "local_grounded";
  extractedText: string;
  notice: string;
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 24000);
    const res = await fetch(`${API_BASE}/ocr-page`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      return {
        mode: "local_grounded",
        extractedText: payload.rawText || "",
        notice: `Worker OCR HTTP ${res.status}: using local Bijoy/Unicode detector.`,
      };
    }
    const data = await res.json();
    if (data?.mode === "server" && data?.extractedText) {
      return {
        mode: "server",
        extractedText: data.extractedText,
        notice: "Converted cleanly to Unicode Bangla + LaTeX via Cloudflare Gemini Vision OCR.",
      };
    }
    return {
      mode: "local_grounded",
      extractedText: payload.rawText || "",
      notice: data?.notice || "Worker OCR fallback active.",
    };
  } catch {
    return {
      mode: "local_grounded",
      extractedText: payload.rawText || "",
      notice: "Cloudflare Worker offline: running local Bijoy/Unicode detector.",
    };
  }
}

export async function requestServerCqGrade(payload: {
  stem: string;
  partLabel: string;
  prompt: string;
  studentAnswer: string;
  modelAnswer: string;
  language: "en" | "bn";
}): Promise<{
  mode: "server" | "local_grounded";
  feedback?: string;
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    const res = await fetch(`${API_BASE}/grade-cq`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return { mode: "local_grounded" };
    const data = await res.json();
    if (data?.mode === "server" && data?.feedback) {
      return { mode: "server", feedback: data.feedback };
    }
    return { mode: "local_grounded" };
  } catch {
    return { mode: "local_grounded" };
  }
}

export async function requestServerValidateAnswer(payload: {
  sessionId: string;
  stationNum: number;
  elapsedSec: number;
}): Promise<{ ok: boolean; mode: "server" | "local_grounded"; reason?: string }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${API_BASE}/validate-answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return { ok: true, mode: "local_grounded" };
    const data = await res.json();
    return { ok: Boolean(data?.ok ?? true), mode: "server", reason: data?.error };
  } catch {
    return { ok: true, mode: "local_grounded" };
  }
}

export interface AnalyzedUploadResult {
  mode: "server" | "local_fallback";
  titleBn?: string;
  titleEn?: string;
  subjectBn?: string;
  subjectEn?: string;
  detectedConcepts: string[];
  extractedNotes: string;
  worldTheme?: "science_complex" | "ancient_library" | "eco_city";
  model?: string;
}

export async function analyzeUploadedFileWithServer(payload: {
  fileName: string;
  mimeType: string;
  fileBase64?: string;
  rawText?: string;
  userNote?: string;
  language: "bn" | "en";
}): Promise<AnalyzedUploadResult | null> {
  try {
    const res = await fetch(`${API_BASE}/analyze-upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(35_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.mode === "server" && data?.analysis) {
      return {
        mode: "server",
        model: data.model,
        ...data.analysis,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export interface ServerGeneratedStation {
  stationNumber: number;
  kind: "mcq" | "short_lock" | "scenario" | "boss_open";
  titleBn: string;
  titleEn: string;
  objectiveBn?: string;
  objectiveEn?: string;
  hintBn: string;
  hintEn: string;
  sourceCitationBn?: string;
  sourceCitationEn?: string;
  questionBn?: string;
  questionEn?: string;
  options?: { textBn: string; textEn: string; isCorrect: boolean }[];
  explanationBn?: string;
  explanationEn?: string;
  promptBn?: string;
  promptEn?: string;
  acceptedAnswers?: string[];
  problemBn?: string;
  problemEn?: string;
  sampleAnswerBn?: string;
  sampleAnswerEn?: string;
  requiredKeywords?: string[];
}

export interface ServerGeneratedGameResponse {
  mode: "server";
  model?: string;
  game: {
    titleBn: string;
    titleEn: string;
    subjectBn: string;
    subjectEn: string;
    worldTheme: "science_complex" | "ancient_library" | "eco_city";
    storyIntroBn: string;
    storyIntroEn: string;
    citationsBn: string[];
    citationsEn: string[];
    stations: ServerGeneratedStation[];
  };
}

export async function generateCustomGameWithServer(payload: {
  topic: string;
  prompt?: string;
  sourceFileName?: string;
  extractedNotes?: string;
  fileBase64?: string;
  mimeType?: string;
  language: "bn" | "en";
}): Promise<ServerGeneratedGameResponse | null> {
  try {
    const res = await fetch(`${API_BASE}/generate-game`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(35_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.mode === "server" && data?.game && Array.isArray(data.game.stations)) {
      return data as ServerGeneratedGameResponse;
    }
    return null;
  } catch {
    return null;
  }
}
