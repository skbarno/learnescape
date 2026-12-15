"use client";

import { BLOOM_LEVELS, RAG_CURRICULUM_BANK, CurriculumRagChunk } from "./rag-knowledge-base";

export interface TutorProgressSnapshot {
  preScorePct: number | null;
  postScorePct: number | null;
  totalAttempts: number;
  correctAttempts: number;
  avgLatencyMs: number;
  currentBloomLevel: 1 | 2 | 3 | 4 | 5 | 6;
  studyTimeHoursPerWeek: number; // UCI studytime feature (1-4 scale)
  pastFailures: number;          // UCI failures feature (0-3)
  absences: number;              // UCI absences feature (0+)
  socraticPasses: number;
  handwrittenChecksPassed: number;
  history: {
    chunkId: string;
    bloomLevel: number;
    correct: boolean;
    latencyMs: number;
    timestamp: number;
  }[];
}

const STORAGE_KEY = "learnescape_ai_teacher_telemetry_v1";

export const DEFAULT_TELEMETRY: TutorProgressSnapshot = {
  preScorePct: null,
  postScorePct: null,
  totalAttempts: 0,
  correctAttempts: 0,
  avgLatencyMs: 0,
  currentBloomLevel: 2,
  studyTimeHoursPerWeek: 2,
  pastFailures: 0,
  absences: 1,
  socraticPasses: 0,
  handwrittenChecksPassed: 0,
  history: [],
};

export function loadTutorTelemetry(): TutorProgressSnapshot {
  if (typeof window === "undefined") return DEFAULT_TELEMETRY;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return DEFAULT_TELEMETRY;
  try {
    return { ...DEFAULT_TELEMETRY, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_TELEMETRY;
  }
}

export function saveTutorTelemetry(snapshot: TutorProgressSnapshot) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

export function resetTutorTelemetry(): TutorProgressSnapshot {
  saveTutorTelemetry(DEFAULT_TELEMETRY);
  return DEFAULT_TELEMETRY;
}

/**
 * UCI Student Performance predictive risk scorer.
 * Computes transparent struggle probability (0..100%) from measurable behavior + UCI features.
 */
export function computeUciRiskProfile(snapshot: TutorProgressSnapshot): {
  riskScorePct: number;
  riskTier: "Low" | "Moderate" | "Elevated";
  factors: string[];
} {
  const accuracy =
    snapshot.totalAttempts > 0
      ? snapshot.correctAttempts / snapshot.totalAttempts
      : 0.7;

  // Deterministic logistic-style risk formula using UCI features + live latency
  let score = 20;
  score += snapshot.pastFailures * 18;
  score += Math.min(25, snapshot.absences * 2.5);
  score -= (snapshot.studyTimeHoursPerWeek - 1) * 7;

  if (snapshot.totalAttempts > 0) {
    score += (1 - accuracy) * 35;
    if (snapshot.avgLatencyMs > 15000) score += 12;
    else if (snapshot.avgLatencyMs > 0 && snapshot.avgLatencyMs < 7000) score -= 8;
  }

  const clamped = Math.max(5, Math.min(95, Math.round(score)));
  const riskTier = clamped >= 60 ? "Elevated" : clamped >= 32 ? "Moderate" : "Low";

  const factors: string[] = [];
  if (snapshot.pastFailures > 0) factors.push(`Prior module struggles: ${snapshot.pastFailures}`);
  if (snapshot.avgLatencyMs > 15000) factors.push("High response latency (>15s)");
  if (snapshot.totalAttempts > 0 && accuracy < 0.6) factors.push("Low accuracy on recent probes");
  if (snapshot.studyTimeHoursPerWeek >= 3) factors.push("Strong weekly study cadence");
  if (factors.length === 0) factors.push("Balanced baseline across latency & UCI study habits");

  return { riskScorePct: clamped, riskTier, factors };
}

/**
 * Computes next Bloom level based on response accuracy and response latency (ms).
 */
export function computeNextBloomLevel(
  current: 1 | 2 | 3 | 4 | 5 | 6,
  correct: boolean,
  latencyMs: number
): {
  nextLevel: 1 | 2 | 3 | 4 | 5 | 6;
  reason: string;
} {
  if (!correct) {
    const down = Math.max(1, current - 1) as 1 | 2 | 3 | 4 | 5 | 6;
    return {
      nextLevel: down,
      reason:
        down < current
          ? `Incorrect response: stepping down to Bloom Level ${down} (${BLOOM_LEVELS[down].name}) with grounded OpenStax scaffold.`
          : `Incorrect at Bloom Level 1: reinforcing core definition before escalating.`,
    };
  }

  if (latencyMs > 14000) {
    return {
      nextLevel: current,
      reason: `Correct, but took ${(latencyMs / 1000).toFixed(1)}s (>14s latency threshold): holding at Bloom Level ${current} (${BLOOM_LEVELS[current].name}) to build fluency.`,
    };
  }

  const up = Math.min(6, current + 1) as 1 | 2 | 3 | 4 | 5 | 6;
  return {
    nextLevel: up,
    reason:
      up > current
        ? `Fast & accurate (${(latencyMs / 1000).toFixed(1)}s): advancing to Bloom Level ${up} (${BLOOM_LEVELS[up].name}).`
        : `Mastered highest Bloom tier (${BLOOM_LEVELS[up].name}) with low latency.`,
  };
}

/**
 * Retrieves top curriculum RAG chunk matching target Bloom tier (and excluding just-seen id if possible).
 */
export function retrieveAdaptiveRagChunk(
  targetBloom: 1 | 2 | 3 | 4 | 5 | 6,
  excludeId?: string
): CurriculumRagChunk {
  const exact = RAG_CURRICULUM_BANK.filter(
    (c) => c.bloomLevel === targetBloom && c.id !== excludeId
  );
  if (exact.length > 0) return exact[0];

  const sameLevel = RAG_CURRICULUM_BANK.find((c) => c.bloomLevel === targetBloom);
  if (sameLevel) return sameLevel;

  return RAG_CURRICULUM_BANK[0];
}

export interface ArxivPaper {
  id: string;
  title: string;
  summary: string;
  published: string;
  link: string;
  authors: string[];
}

/**
 * Live fetch to public ArXiv Atom API (`export.arxiv.org`) with safe offline/CORS fallback.
 */
export async function fetchLiveArxivPapers(
  query: string,
  maxResults = 2
): Promise<{ papers: ArxivPaper[]; isLive: boolean }> {
  const fallback: ArxivPaper[] = [
    {
      id: "arxiv-fallback-1",
      title: "Bloom's Taxonomy-Guided Retrieval-Augmented Tutoring Systems",
      summary:
        "Evaluates adaptive educational tutoring agents pairing response-latency telemetry with hierarchical cognitive scaffolding.",
      published: "2025",
      link: "https://arxiv.org/list/cs.CY/recent",
      authors: ["ArXiv Open Educational Systems Archive"],
    },
    {
      id: "arxiv-fallback-2",
      title: "Multimodal Step-Level Verification for Handwritten STEM Derivations",
      summary:
        "Demonstrates step-by-step error localization across student handwritten algebraic proofs and labeled diagrams.",
      published: "2025",
      link: "https://arxiv.org/list/cs.AI/recent",
      authors: ["ArXiv Applied AI Archive"],
    },
  ];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(
      query
    )}&start=0&max_results=${maxResults}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) return { papers: fallback, isLive: false };
    const xmlText = await res.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, "application/xml");
    const entries = Array.from(doc.querySelectorAll("entry"));
    if (entries.length === 0) return { papers: fallback, isLive: false };

    const papers: ArxivPaper[] = entries.map((entry, idx) => {
      const title = (entry.querySelector("title")?.textContent || "ArXiv Paper").replace(/\s+/g, " ").trim();
      const summary = (entry.querySelector("summary")?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 220) + "...";
      const link = entry.querySelector("id")?.textContent?.trim() || "https://arxiv.org";
      const published = (entry.querySelector("published")?.textContent || "").slice(0, 10);
      const authors = Array.from(entry.querySelectorAll("author > name"))
        .slice(0, 2)
        .map((a) => a.textContent || "");
      return { id: `live-${idx}-${link}`, title, summary, published, link, authors };
    });

    return { papers, isLive: true };
  } catch {
    return { papers: fallback, isLive: false };
  }
}
