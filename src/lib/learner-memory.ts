"use client";

import { BloomTier, SubjectName, TOPIC_GRAPH } from "./rag-pipeline";

export type AdaptationQuadrant =
  | "fast_correct"
  | "slow_correct"
  | "fast_wrong_slip"
  | "slow_wrong_gap";

export interface TopicMemoryState {
  topicId: string;
  subject: SubjectName;
  masteryPct: number;
  bloomLevel: BloomTier;
  attempts: number;
  correct: number;
  avgLatencyMs: number;
  preScorePct: number | null;
  postScorePct: number | null;
  retentionScorePct?: number | null;
  retentionTestedAt?: number | null;
  normalizedGain: number | null;
  timeOnTaskSec: number;
  hintsUsed: number;
  misconceptionTags: string[];
}

export interface EpisodicAttempt {
  id: string;
  timestamp: number;
  topicId: string;
  questionId: string;
  bloomLevel: BloomTier;
  correct: boolean;
  latencyMs: number;
  quadrant: AdaptationQuadrant;
  misconceptionTag: string | null;
  whyThisQuestion: string;
  selectedAnswerIndex?: number;
  expectedAnswerIndex?: number;
}

export interface AgentTraceStep {
  id: string;
  agent:
    | "Profiler"
    | "Retriever"
    | "DifficultyController"
    | "QuestionGenerator"
    | "SocraticTutor"
    | "HandwritingReviewer"
    | "LanguageCoach"
    | "ProgressAnalyst"
    | "Guardrail";
  action: string;
  decision: string;
  durationMs: number;
  executionMode: "server" | "local_grounded";
}

export interface LearnerMemory {
  learnerId: string;
  handle: string;
  grade: string;
  language: "en" | "bn";
  cohortCode: string;
  isSynthetic: boolean;
  diagnosticCompleted: boolean;
  studyTimeScale: number; // UCI 1..4
  pastFailures: number;
  absences: number;
  topicStates: Record<string, TopicMemoryState>;
  episodicHistory: EpisodicAttempt[];
  lastTrace: AgentTraceStep[];
  teacherOverride?: {
    targetBloom: BloomTier;
    focusTopicId: string;
    note: string;
    updatedAt: number;
  };
}

const REAL_MEMORY_KEY = "learnescape_real_memory_v1";
const SYNTHETIC_MEMORY_KEY = "learnescape_synthetic_memory_v1";
const COHORT_RECORDS_KEY = "learnescape_cohort_pilot_records_v1";

export function buildEmptyTopicStates(): Record<string, TopicMemoryState> {
  const map: Record<string, TopicMemoryState> = {};
  for (const t of TOPIC_GRAPH) {
    map[t.topicId] = {
      topicId: t.topicId,
      subject: t.subject,
      masteryPct: 40,
      bloomLevel: 2,
      attempts: 0,
      correct: 0,
      avgLatencyMs: 0,
      preScorePct: null,
      postScorePct: null,
      retentionScorePct: null,
      retentionTestedAt: null,
      normalizedGain: null,
      timeOnTaskSec: 0,
      hintsUsed: 0,
      misconceptionTags: [],
    };
  }
  return map;
}

export function createInitialMemory(params: {
  learnerId: string;
  handle: string;
  grade?: string;
  language?: "en" | "bn";
  isSynthetic?: boolean;
  cohortCode?: string;
}): LearnerMemory {
  const topicStates = buildEmptyTopicStates();
  if (params.isSynthetic) {
    // Seed transparent synthetic baseline clearly labeled as synthetic demo data
    topicStates["phy-kinematics"] = {
      ...topicStates["phy-kinematics"],
      masteryPct: 58,
      bloomLevel: 2,
      attempts: 3,
      correct: 2,
      avgLatencyMs: 9200,
      preScorePct: 33,
      timeOnTaskSec: 95,
      hintsUsed: 1,
      misconceptionTags: ["sign_error_deceleration"],
    };
    topicStates["chem-bonding"] = {
      ...topicStates["chem-bonding"],
      masteryPct: 52,
      bloomLevel: 2,
      attempts: 2,
      correct: 1,
      avgLatencyMs: 16200,
      preScorePct: 33,
      timeOnTaskSec: 80,
      hintsUsed: 2,
      misconceptionTags: ["polar_vs_nonpolar_gap"],
    };
  }

  return {
    learnerId: params.learnerId,
    handle: params.handle,
    grade: params.grade || "Class 10",
    language: params.language || "en",
    cohortCode: params.cohortCode || "PILOT-26",
    isSynthetic: Boolean(params.isSynthetic),
    diagnosticCompleted: Boolean(params.isSynthetic),
    studyTimeScale: params.isSynthetic ? 2 : 2,
    pastFailures: params.isSynthetic ? 1 : 0,
    absences: params.isSynthetic ? 2 : 0,
    topicStates,
    episodicHistory: params.isSynthetic
      ? [
          {
            id: "syn-ep-1",
            timestamp: Date.now() - 180000,
            topicId: "phy-kinematics",
            questionId: "pre-kin-1",
            bloomLevel: 2,
            correct: false,
            latencyMs: 16400,
            quadrant: "slow_wrong_gap",
            misconceptionTag: "sign_error_deceleration",
            whyThisQuestion: "Synthetic baseline diagnostic item on deceleration.",
          },
        ]
      : [],
    lastTrace: [],
  };
}

export function loadLearnerMemory(
  isSynthetic: boolean,
  fallbackParams?: { learnerId: string; handle: string; grade?: string; language?: "en" | "bn" }
): LearnerMemory {
  if (typeof window === "undefined") {
    return createInitialMemory({
      learnerId: fallbackParams?.learnerId || "ssr",
      handle: fallbackParams?.handle || "scholar",
      isSynthetic,
    });
  }
  const key = isSynthetic ? SYNTHETIC_MEMORY_KEY : REAL_MEMORY_KEY;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as LearnerMemory;
      return {
        ...createInitialMemory({
          learnerId: parsed.learnerId || "scholar",
          handle: parsed.handle || "scholar",
          isSynthetic,
        }),
        ...parsed,
        topicStates: { ...buildEmptyTopicStates(), ...(parsed.topicStates || {}) },
        isSynthetic,
      };
    }
  } catch {}
  const initial = createInitialMemory({
    learnerId: fallbackParams?.learnerId || (isSynthetic ? "demo-synth-01" : "real-usr"),
    handle: fallbackParams?.handle || (isSynthetic ? "demo_synthetic" : "learner"),
    grade: fallbackParams?.grade,
    language: fallbackParams?.language,
    isSynthetic,
  });
  localStorage.setItem(key, JSON.stringify(initial));
  return initial;
}

export function saveLearnerMemory(memory: LearnerMemory) {
  if (typeof window === "undefined") return;
  const key = memory.isSynthetic ? SYNTHETIC_MEMORY_KEY : REAL_MEMORY_KEY;
  localStorage.setItem(key, JSON.stringify(memory));

  // Mirror real (non-synthetic) pilot cohort summary strictly separately from synthetic demo
  if (!memory.isSynthetic) {
    try {
      const raw = localStorage.getItem(COHORT_RECORDS_KEY);
      const map: Record<string, PilotCohortRow> = raw ? JSON.parse(raw) : {};
      const preVals = Object.values(memory.topicStates)
        .map((t) => t.preScorePct)
        .filter((v): v is number => v !== null);
      const postVals = Object.values(memory.topicStates)
        .map((t) => t.postScorePct)
        .filter((v): v is number => v !== null);
      const retVals = Object.values(memory.topicStates)
        .map((t) => t.retentionScorePct ?? null)
        .filter((v): v is number => v !== null);

      const avgPre = preVals.length
        ? Math.round(preVals.reduce((s, v) => s + v, 0) / preVals.length)
        : null;
      const avgPost = postVals.length
        ? Math.round(postVals.reduce((s, v) => s + v, 0) / postVals.length)
        : null;
      const avgRet = retVals.length
        ? Math.round(retVals.reduce((s, v) => s + v, 0) / retVals.length)
        : null;

      map[memory.learnerId] = {
        learnerId: memory.learnerId,
        pseudonymId: `anon_${memory.handle.slice(0, 4)}_${memory.learnerId.slice(-4)}`,
        handle: memory.handle,
        grade: memory.grade,
        cohortCode: memory.cohortCode,
        avgPrePct: avgPre,
        avgPostPct: avgPost,
        avgRetentionPct: avgRet,
        normalizedGainG: computeNormalizedGain(avgPre, avgPost),
        totalAttempts: memory.episodicHistory.length,
        avgLatencyMs: Math.round(
          memory.episodicHistory.reduce((s, e) => s + e.latencyMs, 0) /
            Math.max(1, memory.episodicHistory.length)
        ),
        misconceptionCount: Object.values(memory.topicStates).reduce(
          (s, t) => s + t.misconceptionTags.length,
          0
        ),
        teacherVerified: Boolean(memory.teacherOverride),
        updatedAt: Date.now(),
      };
      localStorage.setItem(COHORT_RECORDS_KEY, JSON.stringify(map));
    } catch {}
  }
}

export function deleteLearnerMemory(isSynthetic: boolean): LearnerMemory {
  if (typeof window !== "undefined") {
    localStorage.removeItem(isSynthetic ? SYNTHETIC_MEMORY_KEY : REAL_MEMORY_KEY);
  }
  return loadLearnerMemory(isSynthetic);
}

export interface PilotCohortRow {
  learnerId: string;
  pseudonymId?: string;
  handle: string;
  grade: string;
  cohortCode: string;
  avgPrePct: number | null;
  avgPostPct: number | null;
  avgRetentionPct?: number | null;
  normalizedGainG: number | null;
  totalAttempts: number;
  avgLatencyMs: number;
  misconceptionCount: number;
  teacherVerified?: boolean;
  updatedAt: number;
}

export interface PilotCohortSummary {
  cohortCode: string;
  totalEnrolled: number;
  completedPrePostCount: number;
  attritionPreOnlyCount: number;
  attritionRatePct: number;
  avgNormalizedGainG: number | null;
  avgRetentionPct: number | null;
  teacherVerifiedCount: number;
}

export function summarizePilotCohort(rows: PilotCohortRow[], cohortCode = "ALL"): PilotCohortSummary {
  const completed = rows.filter((r) => r.avgPrePct !== null && r.avgPostPct !== null);
  const preOnly = rows.filter((r) => r.avgPrePct !== null && r.avgPostPct === null);
  const gains = completed
    .map((r) => r.normalizedGainG)
    .filter((g): g is number => g !== null);
  const rets = rows
    .map((r) => r.avgRetentionPct ?? null)
    .filter((v): v is number => v !== null);

  return {
    cohortCode,
    totalEnrolled: rows.length,
    completedPrePostCount: completed.length,
    attritionPreOnlyCount: preOnly.length,
    attritionRatePct: rows.length ? Math.round((preOnly.length / rows.length) * 100) : 0,
    avgNormalizedGainG: gains.length
      ? Number((gains.reduce((s, v) => s + v, 0) / gains.length).toFixed(3))
      : null,
    avgRetentionPct: rets.length
      ? Math.round(rets.reduce((s, v) => s + v, 0) / rets.length)
      : null,
    teacherVerifiedCount: rows.filter((r) => r.teacherVerified).length,
  };
}

export function recordDelayedRetentionScore(
  memory: LearnerMemory,
  topicId: string,
  retentionPct: number
): LearnerMemory {
  const prev = memory.topicStates[topicId] || buildEmptyTopicStates()[topicId];
  if (!prev) return memory;
  const next: LearnerMemory = {
    ...memory,
    topicStates: {
      ...memory.topicStates,
      [topicId]: {
        ...prev,
        retentionScorePct: Math.max(0, Math.min(100, Math.round(retentionPct))),
        retentionTestedAt: Date.now(),
      },
    },
  };
  saveLearnerMemory(next);
  return next;
}

export function loadRealPilotCohortRecords(cohortCode?: string): PilotCohortRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(COHORT_RECORDS_KEY);
    const map: Record<string, PilotCohortRow> = raw ? JSON.parse(raw) : {};
    const rows = Object.values(map);
    return cohortCode ? rows.filter((r) => r.cohortCode === cohortCode) : rows;
  } catch {
    return [];
  }
}

/**
 * Normalized Learning Gain: g = (post - pre) / (100 - pre)
 */
export function computeNormalizedGain(pre: number | null, post: number | null): number | null {
  if (pre === null || post === null) return null;
  if (pre >= 100) return post >= 100 ? 1 : 0;
  return Number(((post - pre) / (100 - pre)).toFixed(3));
}
