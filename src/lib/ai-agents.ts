/**
 * 9 Single-Responsibility Agents for Learnescape AI Teacher
 * Every action emits transparent AgentTraceStep[] telemetry for UI & audit inspection.
 */

import {
  BLOOM_MAP,
  BloomTier,
  CurriculumChunk,
  CurriculumQuestionItem,
  TOPIC_GRAPH,
  retrieveCurriculumPassages,
  selectQuestionForAdaptiveTurn,
} from "./rag-pipeline";
import {
  AdaptationQuadrant,
  AgentTraceStep,
  LearnerMemory,
  computeNormalizedGain,
} from "./learner-memory";

export const LATENCY_FLUENCY_MS = 14000;
export const LATENCY_SLIP_MS = 3500;

export interface GuardrailOutcome {
  safe: boolean;
  sanitizedText: string;
  flags: string[];
}

/** Agent 9: Guardrail (PII scrubbing + prompt-injection & age safety check) */
export function runGuardrailAgent(input: string): {
  outcome: GuardrailOutcome;
  trace: AgentTraceStep;
} {
  const t0 = performance.now();
  const flags: string[] = [];
  let text = input;

  // Detect and mask emails, BD phone numbers, and 10/13/17-digit NID numbers
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/i.test(text)) {
    flags.push("pii_email_redacted");
    text = text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/gi, "[REDACTED_EMAIL]");
  }
  if (/(?:\+?880|0)1[3-9]\d{8}\b/.test(text)) {
    flags.push("pii_phone_redacted");
    text = text.replace(/(?:\+?880|0)1[3-9]\d{8}\b/g, "[REDACTED_PHONE]");
  }
  if (/\b(?:\d{10}|\d{13}|\d{17})\b/.test(text)) {
    flags.push("pii_nid_redacted");
    text = text.replace(/\b(?:\d{10}|\d{13}|\d{17})\b/g, "[REDACTED_ID]");
  }

  // Prompt injection patterns
  const injectionRe =
    /(ignore\s+previous\s+instructions|system\s+prompt|jailbreak|<script|override\s+rules)/i;
  const hasInjection = injectionRe.test(text);
  if (hasInjection) flags.push("prompt_injection_blocked");

  const unsafeRe = /(self-harm|suicide|weapon|explicit|bomb\s+making|malware)/i;
  const hasUnsafe = unsafeRe.test(text);
  if (hasUnsafe) flags.push("safety_policy_blocked");

  const safe = !hasInjection && !hasUnsafe;
  return {
    outcome: { safe, sanitizedText: text, flags },
    trace: {
      id: `tr-guard-${Date.now()}`,
      agent: "Guardrail",
      action: "Validate input, redact PII, block injection/unsafe prompts",
      decision: safe
        ? flags.length
          ? `Allowed after redacting: ${flags.join(", ")}`
          : "Input passed safety & PII checks"
        : `Blocked request: ${flags.join(", ")}`,
      durationMs: Math.max(1, Math.round(performance.now() - t0)),
      executionMode: "local_grounded",
    },
  };
}

export function computeContextualLatencyBounds(opts?: {
  promptWordCount?: number;
  bloomLevel?: BloomTier;
  extendedTime?: boolean;
}): { slipMs: number; fluencyMs: number; note: string } {
  const words = Math.max(0, opts?.promptWordCount ?? 0);
  const readingExtraMs = words > 20 ? Math.min(8000, (words - 20) * 180) : 0;
  const cognitiveExtraMs = opts?.bloomLevel && opts.bloomLevel >= 4 ? (opts.bloomLevel - 3) * 1500 : 0;
  const scale = opts?.extendedTime ? 1.5 : 1.0;

  return {
    slipMs: Math.round(LATENCY_SLIP_MS * scale),
    fluencyMs: Math.round((LATENCY_FLUENCY_MS + readingExtraMs + cognitiveExtraMs) * scale),
    note: `slip=${Math.round(LATENCY_SLIP_MS * scale)}ms, fluency=${Math.round((LATENCY_FLUENCY_MS + readingExtraMs + cognitiveExtraMs) * scale)}ms`,
  };
}

/** Spaced Repetition & Retrieval Practice Scheduler */
export function getDueReviewTopics(memory: LearnerMemory): {
  topicId: string;
  priorityScore: number;
  reason: string;
}[] {
  return Object.values(memory.topicStates)
    .map((state) => {
      const gapScore = Math.max(0, 100 - state.masteryPct);
      const misconceptionBoost = state.misconceptionTags.length * 15;
      const untestedBoost = state.attempts === 0 ? 10 : 0;
      const priorityScore = gapScore + misconceptionBoost + untestedBoost;
      const reason =
        state.misconceptionTags.length > 0
          ? `Active misconception (${state.misconceptionTags[0]}) & mastery ${state.masteryPct}%`
          : state.attempts === 0
          ? "Diagnostic retrieval baseline needed"
          : `Consolidate retrieval fluency (${state.masteryPct}% mastery)`;
      return { topicId: state.topicId, priorityScore, reason };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

/** Agent 3: DifficultyController (Strict 4-Quadrant Bloom + Latency Policy) */
export function runDifficultyControllerAgent(params: {
  currentBloom: BloomTier;
  correct: boolean;
  latencyMs: number;
  promptWordCount?: number;
  extendedTime?: boolean;
}): {
  nextBloom: BloomTier;
  quadrant: AdaptationQuadrant;
  misconceptionTag: string | null;
  reasonEn: string;
  reasonBn: string;
  showHintPrompt: boolean;
  reteachRecommended: boolean;
  trace: AgentTraceStep;
} {
  const t0 = performance.now();
  const { currentBloom, correct, latencyMs } = params;
  const sec = (latencyMs / 1000).toFixed(1);
  const bounds =
    params.promptWordCount !== undefined || params.extendedTime
      ? computeContextualLatencyBounds({
          promptWordCount: params.promptWordCount,
          bloomLevel: currentBloom,
          extendedTime: params.extendedTime,
        })
      : { slipMs: LATENCY_SLIP_MS, fluencyMs: LATENCY_FLUENCY_MS, note: "default thresholds" };

  if (correct && latencyMs <= bounds.fluencyMs) {
    const nextBloom = Math.min(6, currentBloom + 1) as BloomTier;
    const reasonEn =
      nextBloom > currentBloom
        ? `Fast & accurate (${sec}s): stepping up to Bloom ${nextBloom} (${BLOOM_MAP[nextBloom].name}).`
        : `Mastered top Bloom ${nextBloom} (${BLOOM_MAP[nextBloom].name}) in ${sec}s.`;
    const reasonBn =
      nextBloom > currentBloom
        ? `দ্রুত ও সঠিক উত্তর (${sec}s): ব্লুম স্তর ${nextBloom}-এ উন্নীত করা হয়েছে।`
        : `সর্বোচ্চ ব্লুম স্তর ${nextBloom} (${sec}s) দক্ষতার সাথে সম্পন্ন হয়েছে।`;

    return {
      nextBloom,
      quadrant: "fast_correct",
      misconceptionTag: null,
      reasonEn,
      reasonBn,
      showHintPrompt: false,
      reteachRecommended: false,
      trace: {
        id: `tr-diff-${Date.now()}`,
        agent: "DifficultyController",
        action: `Evaluate answer (correct=true, latency=${sec}s)`,
        decision: `Q1 Fast+Correct -> Bloom ${currentBloom} -> ${nextBloom}`,
        durationMs: Math.max(1, Math.round(performance.now() - t0)),
        executionMode: "local_grounded",
      },
    };
  }

  if (correct && latencyMs > bounds.fluencyMs) {
    return {
      nextBloom: currentBloom,
      quadrant: "slow_correct",
      misconceptionTag: "high_cognitive_load",
      reasonEn: `Correct, but took ${sec}s (>${(bounds.fluencyMs / 1000).toFixed(1)}s threshold): holding at Bloom ${currentBloom} (${BLOOM_MAP[currentBloom].name}) to build fluency.`,
      reasonBn: `সঠিক উত্তর, তবে সময় লেগেছে ${sec}s: দক্ষতা দৃঢ় করতে স্তর ${currentBloom} রাখা হয়েছে।`,
      showHintPrompt: false,
      reteachRecommended: false,
      trace: {
        id: `tr-diff-${Date.now()}`,
        agent: "DifficultyController",
        action: `Evaluate answer (correct=true, latency=${sec}s)`,
        decision: `Q2 Slow+Correct -> Hold Bloom ${currentBloom}`,
        durationMs: Math.max(1, Math.round(performance.now() - t0)),
        executionMode: "local_grounded",
      },
    };
  }

  if (!correct && latencyMs <= bounds.slipMs) {
    return {
      nextBloom: currentBloom,
      quadrant: "fast_wrong_slip",
      misconceptionTag: "probable_slip_or_guess",
      reasonEn: `Fast miss (${sec}s <= ${(bounds.slipMs / 1000).toFixed(1)}s): flagged as probable slip/guess. Staying at Bloom ${currentBloom} with a targeted hint instead of dropping difficulty.`,
      reasonBn: `খুব দ্রুত ভুল উত্তর (${sec}s): এটি অসতর্ক ভুল বা অনুমান হিসেবে চিহ্নিত। স্তর না কমিয়ে ক্লু দেওয়া হচ্ছে।`,
      showHintPrompt: true,
      reteachRecommended: false,
      trace: {
        id: `tr-diff-${Date.now()}`,
        agent: "DifficultyController",
        action: `Evaluate answer (correct=false, latency=${sec}s)`,
        decision: `Q3 Fast+Wrong (Slip/Guess) -> Hold Bloom ${currentBloom} + Hint`,
        durationMs: Math.max(1, Math.round(performance.now() - t0)),
        executionMode: "local_grounded",
      },
    };
  }

  const nextBloom = Math.max(1, currentBloom - 1) as BloomTier;
  return {
    nextBloom,
    quadrant: "slow_wrong_gap",
    misconceptionTag: "conceptual_gap_needs_scaffold",
    reasonEn: `Slow miss (${sec}s): stepping down to Bloom ${nextBloom} (${BLOOM_MAP[nextBloom].name}) to re-teach with grounded curriculum citation.`,
    reasonBn: `বেশি সময়ে ভুল উত্তর (${sec}s): মূল ধারণা ঝালাই করতে ব্লুম স্তর ${nextBloom}-এ নামিয়ে ব্যাখ্যা দেখানো হচ্ছে।`,
    showHintPrompt: true,
    reteachRecommended: true,
    trace: {
      id: `tr-diff-${Date.now()}`,
      agent: "DifficultyController",
      action: `Evaluate answer (correct=false, latency=${sec}s)`,
      decision: `Q4 Slow+Wrong -> Step down Bloom ${currentBloom} -> ${nextBloom} & re-teach`,
      durationMs: Math.max(1, Math.round(performance.now() - t0)),
      executionMode: "local_grounded",
    },
  };
}

/** Agent 2: Retriever */
export function runRetrieverAgent(query: string, topicId?: string): {
  grounded: boolean;
  topChunk: CurriculumChunk | null;
  allChunks: CurriculumChunk[];
  reason: string;
  trace: AgentTraceStep;
} {
  const t0 = performance.now();
  const res = retrieveCurriculumPassages(query, { topicId, topK: 2 });
  return {
    grounded: res.grounded,
    topChunk: res.hits[0]?.chunk || null,
    allChunks: res.hits.map((h) => h.chunk),
    reason: res.reason,
    trace: {
      id: `tr-ret-${Date.now()}`,
      agent: "Retriever",
      action: `Search vector index (topic=${topicId || "any"})`,
      decision: res.grounded
        ? `Grounded (${res.hits[0].chunk.source} · score ${res.hits[0].rerankScore})`
        : "Abstained (similarity below threshold)",
      durationMs: Math.max(1, Math.round(performance.now() - t0)),
      executionMode: "local_grounded",
    },
  };
}

/** Agent 4: QuestionGenerator (pairs selected item with explicit Why? rationale) */
export function runQuestionGeneratorAgent(params: {
  memory: LearnerMemory;
  topicId: string;
  excludeIds?: string[];
  lastAdaptationReason?: string;
}): {
  question: CurriculumQuestionItem;
  whyThisQuestionEn: string;
  whyThisQuestionBn: string;
  trace: AgentTraceStep;
} {
  const t0 = performance.now();
  const topicState = params.memory.topicStates[params.topicId];
  const effectiveBloom: BloomTier =
    params.memory.teacherOverride?.focusTopicId === params.topicId
      ? params.memory.teacherOverride.targetBloom
      : topicState?.bloomLevel || 2;

  const q = selectQuestionForAdaptiveTurn(
    params.topicId,
    effectiveBloom,
    params.excludeIds || []
  );
  const topicMeta = TOPIC_GRAPH.find((t) => t.topicId === q.topicId);

  const overrideNote =
    params.memory.teacherOverride?.focusTopicId === params.topicId
      ? ` Teacher override active (target Bloom ${effectiveBloom}).`
      : "";

  const whyThisQuestionEn = `Selected for ${topicMeta?.titleEn || q.topicId} at Bloom Level ${q.bloomLevel} (${BLOOM_MAP[q.bloomLevel].name}). Topic mastery is ${topicState?.masteryPct ?? 40}% (${topicState?.attempts ?? 0} prior attempts).${overrideNote} ${params.lastAdaptationReason || ""}`.trim();
  const whyThisQuestionBn = `নির্বাচিত: ${topicMeta?.titleBn || q.topicId} (ব্লুম স্তর ${q.bloomLevel})। বর্তমান দক্ষতা ${topicState?.masteryPct ?? 40}%।`;

  return {
    question: q,
    whyThisQuestionEn,
    whyThisQuestionBn,
    trace: {
      id: `tr-qgen-${Date.now()}`,
      agent: "QuestionGenerator",
      action: `Select question (topic=${q.topicId}, targetBloom=${effectiveBloom})`,
      decision: `Served ${q.id} (Bloom ${q.bloomLevel})`,
      durationMs: Math.max(1, Math.round(performance.now() - t0)),
      executionMode: "local_grounded",
    },
  };
}

/** Agent 1 & 8 Combined Update: Profiler + ProgressAnalyst */
export function runProfileAndProgressUpdate(params: {
  memory: LearnerMemory;
  topicId: string;
  questionId: string;
  bloomAttempted: BloomTier;
  correct: boolean;
  latencyMs: number;
  usedHint?: boolean;
  whyThisQuestion: string;
}): {
  updatedMemory: LearnerMemory;
  adaptation: ReturnType<typeof runDifficultyControllerAgent>;
  traces: AgentTraceStep[];
} {
  const t0 = performance.now();
  const prevState = params.memory.topicStates[params.topicId];
  const adaptation = runDifficultyControllerAgent({
    currentBloom: prevState?.bloomLevel || params.bloomAttempted,
    correct: params.correct,
    latencyMs: params.latencyMs,
  });

  const prevAttempts = prevState?.attempts || 0;
  const newAttempts = prevAttempts + 1;
  const newCorrect = (prevState?.correct || 0) + (params.correct ? 1 : 0);
  const newAvgLatency = Math.round(
    ((prevState?.avgLatencyMs || 0) * prevAttempts + params.latencyMs) / newAttempts
  );
  const masteryDelta = params.correct
    ? params.latencyMs <= LATENCY_FLUENCY_MS
      ? 10
      : 6
    : adaptation.quadrant === "fast_wrong_slip"
    ? -2
    : -6;
  const nextMastery = Math.max(10, Math.min(100, (prevState?.masteryPct ?? 40) + masteryDelta));

  const tags = new Set(prevState?.misconceptionTags || []);
  if (adaptation.misconceptionTag) tags.add(adaptation.misconceptionTag);

  const nextTopicState = {
    ...prevState,
    attempts: newAttempts,
    correct: newCorrect,
    avgLatencyMs: newAvgLatency,
    bloomLevel: adaptation.nextBloom,
    masteryPct: nextMastery,
    timeOnTaskSec: (prevState?.timeOnTaskSec || 0) + Math.max(1, Math.round(params.latencyMs / 1000)),
    hintsUsed: (prevState?.hintsUsed || 0) + (params.usedHint ? 1 : 0),
    misconceptionTags: Array.from(tags),
  };

  const normalizedGain = computeNormalizedGain(
    nextTopicState.preScorePct,
    nextTopicState.postScorePct
  );
  nextTopicState.normalizedGain = normalizedGain;

  const updatedMemory: LearnerMemory = {
    ...params.memory,
    topicStates: {
      ...params.memory.topicStates,
      [params.topicId]: nextTopicState,
    },
    episodicHistory: [
      {
        id: `ep-${Date.now()}`,
        timestamp: Date.now(),
        topicId: params.topicId,
        questionId: params.questionId,
        bloomLevel: params.bloomAttempted,
        correct: params.correct,
        latencyMs: params.latencyMs,
        quadrant: adaptation.quadrant,
        misconceptionTag: adaptation.misconceptionTag,
        whyThisQuestion: params.whyThisQuestion,
      },
      ...params.memory.episodicHistory,
    ].slice(0, 60),
  };

  const profTrace: AgentTraceStep = {
    id: `tr-prof-${Date.now()}`,
    agent: "Profiler",
    action: `Update semantic & episodic memory (${params.topicId})`,
    decision: `Mastery ${prevState?.masteryPct ?? 40}% -> ${nextMastery}% | Tags: ${
      Array.from(tags).join(", ") || "none"
    }`,
    durationMs: Math.max(1, Math.round(performance.now() - t0)),
    executionMode: "local_grounded",
  };

  const progTrace: AgentTraceStep = {
    id: `tr-prog-${Date.now() + 1}`,
    agent: "ProgressAnalyst",
    action: "Compute accuracy trend, time on task & normalized gain g",
    decision:
      normalizedGain !== null
        ? `Recorded gain g = ${normalizedGain}`
        : `Accuracy ${Math.round((newCorrect / newAttempts) * 100)}% (${newAttempts} probes)`,
    durationMs: 1,
    executionMode: "local_grounded",
  };

  const traces = [adaptation.trace, profTrace, progTrace];
  updatedMemory.lastTrace = traces;

  return { updatedMemory, adaptation, traces };
}
