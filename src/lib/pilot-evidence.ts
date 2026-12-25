/**
 * Pilot Validation, Matched Learning Gain Analysis, Future Telemetry Collector,
 * and Authentic User Feedback / Testimonial Governance for Learnescape.
 *
 * STRICT EVIDENCE INTEGRITY POLICY:
 * 1. Owner-reported aggregate figures (N = 40) are transparently labeled as
 *    "Owner-Reported Cohort Summary (Pre-Telemetry Baseline)".
 * 2. Matched learning gains and normalized gain g are calculated ONLY from actual
 *    non-synthetic learner records. When 0 verified matched score records exist,
 *    no synthetic or placeholder scores are substituted.
 * 3. Approved public testimonials require explicit `publishConsent` + admin approval
 *    and never expose student names, emails, or phone numbers.
 */

import { runGuardrailAgent } from "./ai-agents";
import {
  PilotCohortRow,
  computeNormalizedGain,
  loadRealPilotCohortRecords,
} from "./learner-memory";

export type ProvenanceStatus =
  | "owner_reported_unverified"
  | "verified_system_telemetry"
  | "verified_matched_assessment"
  | "simulation_only";

export interface ReportedMetricItem {
  key:
    | "engagedUsers"
    | "completedLessonUsers"
    | "completedPreAndPostUsers"
    | "aiAdaptiveUsers"
    | "returningUsers";
  labelEn: string;
  labelBn: string;
  count: number;
  denominator: number;
  percentage: number;
  provenance: ProvenanceStatus;
  verificationNote: string;
}

export const REPORTED_USER_COHORT = {
  totalReportedUsers: 40,
  denominatorLabel: "40 reported users (Owner-Reported Baseline)",
  dataProvenance: "owner_reported_unverified" as ProvenanceStatus,
  reportedDate: "2026-12-25",
  explanation:
    "Aggregate headcount reported by the project founder across early product usage prior to automated Firestore telemetry rollout. Individual Pre/Post test answer scripts were not logged digitally in this batch.",
  metrics: [
    {
      key: "engagedUsers" as const,
      labelEn: "Product Engagement (Engaged Users)",
      labelBn: "পণ্য ব্যবহারে সক্রিয় শিক্ষার্থী",
      count: 37,
      denominator: 40,
      percentage: Number(((37 / 40) * 100).toFixed(1)),
      provenance: "owner_reported_unverified" as ProvenanceStatus,
      verificationNote: "37/40 = 92.5% (Owner-reported aggregate count; pre-telemetry cohort)",
    },
    {
      key: "completedLessonUsers" as const,
      labelEn: "Lesson Completion (>=1 Lesson Completed)",
      labelBn: "ন্যূনতম ১টি অধ্যায় বা পাঠ সম্পন্ন",
      count: 31,
      denominator: 40,
      percentage: Number(((31 / 40) * 100).toFixed(1)),
      provenance: "owner_reported_unverified" as ProvenanceStatus,
      verificationNote: "31/40 = 77.5% (Owner-reported aggregate count; pre-telemetry cohort)",
    },
    {
      key: "completedPreAndPostUsers" as const,
      labelEn: "Pre-Test & Post-Test Participation",
      labelBn: "শুরুর ও শেষ যাচাই (Pre + Post) সম্পন্ন",
      count: 30,
      denominator: 40,
      percentage: Number(((30 / 40) * 100).toFixed(1)),
      provenance: "owner_reported_unverified" as ProvenanceStatus,
      verificationNote:
        "30/40 = 75.0% participated; item-level matched scores are NOT stored digitally for this legacy batch.",
    },
    {
      key: "aiAdaptiveUsers" as const,
      labelEn: "AI Adaptive Learning & Feedback Usage",
      labelBn: "AI অ্যাডাপ্টিভ শেখা ও ফিডব্যাক ব্যবহার",
      count: 34,
      denominator: 40,
      percentage: Number(((34 / 40) * 100).toFixed(1)),
      provenance: "owner_reported_unverified" as ProvenanceStatus,
      verificationNote: "34/40 = 85.0% (Owner-reported aggregate count; pre-telemetry cohort)",
    },
    {
      key: "returningUsers" as const,
      labelEn: "Returning Users",
      labelBn: "পুনরায় ফিরে আসা শিক্ষার্থী",
      count: 27,
      denominator: 40,
      percentage: Number(((27 / 40) * 100).toFixed(1)),
      provenance: "owner_reported_unverified" as ProvenanceStatus,
      verificationNote: "27/40 = 67.5% (Owner-reported aggregate count; pre-telemetry cohort)",
    },
  ] satisfies ReportedMetricItem[],
};

// ============================================================================
// 10-Event Telemetry Schema & Privacy-Preserving Collector
// ============================================================================

export const PILOT_EVENT_TYPES = [
  "user_engaged",
  "lesson_started",
  "lesson_completed",
  "pretest_completed",
  "posttest_completed",
  "adaptive_hint_triggered",
  "adaptive_reteach_triggered",
  "bloom_level_advanced",
  "ai_feedback_received",
  "user_returned",
] as const;

export type PilotEventType = (typeof PILOT_EVENT_TYPES)[number];

export interface PilotEventRecord {
  eventId: string;
  eventType: PilotEventType;
  learnerPseudoId: string;
  timestampMs: number;
  provenance: "live_app" | "server_validated";
  topicId?: string;
  bloomLevel?: number;
  sessionCode?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface AggregatedTelemetryStats {
  totalEvents: number;
  uniqueLearnersCount: number;
  countsByEvent: Record<PilotEventType, number>;
  uniqueUsersByEvent: Record<PilotEventType, number>;
  returningUsersRatePct: number | null;
}

const PILOT_EVENTS_KEY = "learnescape_pilot_events_v1";
const PILOT_FEEDBACK_KEY = "learnescape_pilot_feedback_v1";
const LAST_VISIT_KEY = "learnescape_last_visit_day_v1";
const DEDUP_SESSION_KEY = "learnescape_pilot_dedup_v1";

export function makePseudonymousId(rawHandleOrId: string): string {
  const clean = String(rawHandleOrId || "learner").trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const suffix = (h >>> 0).toString(36).padStart(6, "0");
  return `anon_${suffix}`;
}

export function loadLocalPilotEvents(): PilotEventRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PILOT_EVENTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as PilotEventRecord[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function sanitizeTelemetryMetadata(
  raw?: Record<string, string | number | boolean>
): Record<string, string | number | boolean> | undefined {
  if (!raw) return undefined;
  const out: Record<string, string | number | boolean> = {};
  const disallowedScoreKeys = new Set([
    "rawScorePct",
    "verifiedScore",
    "scorePct",
    "email",
    "phone",
    "fullName",
  ]);
  let count = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (disallowedScoreKeys.has(k) || count >= 8) continue;
    if (typeof v === "string") {
      out[k.slice(0, 32)] = runGuardrailAgent(v).outcome.sanitizedText.slice(0, 80);
    } else if (typeof v === "number" && Number.isFinite(v)) {
      out[k.slice(0, 32)] = Math.round(v * 100) / 100;
    } else if (typeof v === "boolean") {
      out[k.slice(0, 32)] = v;
    }
    count += 1;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export type FirestoreEventWriter = (ev: PilotEventRecord) => Promise<void>;

let externalEventWriter: FirestoreEventWriter | null = null;
export function registerFirestorePilotEventWriter(fn: FirestoreEventWriter) {
  externalEventWriter = fn;
}

function shouldDeduplicateEvent(
  eventType: PilotEventType,
  learnerPseudoId: string,
  topicId?: string
): boolean {
  if (typeof window === "undefined") return false;
  // Session/engagement events deduplicated per tab session / 10-minute window
  const sessionOnceEvents: PilotEventType[] = ["user_engaged", "user_returned", "lesson_started"];
  const key = `${eventType}:${learnerPseudoId}:${topicId || "global"}`;
  try {
    const raw = sessionStorage.getItem(DEDUP_SESSION_KEY);
    const map: Record<string, number> = raw ? JSON.parse(raw) : {};
    const prevTs = map[key];
    const now = Date.now();
    const cooldownMs = sessionOnceEvents.includes(eventType) ? 30 * 60 * 1000 : 4000;
    if (prevTs && now - prevTs < cooldownMs) {
      return true;
    }
    map[key] = now;
    sessionStorage.setItem(DEDUP_SESSION_KEY, JSON.stringify(map));
  } catch {}
  return false;
}

export function checkAndRecordReturningSession(handleOrId: string, isSynthetic = false) {
  if (typeof window === "undefined" || isSynthetic) return;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const prevDay = localStorage.getItem(LAST_VISIT_KEY);
    if (prevDay && prevDay !== today) {
      recordPilotEvent({
        eventType: "user_returned",
        handleOrId,
        isSynthetic,
        metadata: { previousDay: prevDay },
      });
    }
    localStorage.setItem(LAST_VISIT_KEY, today);
  } catch {}
}

export function recordPilotEvent(params: {
  eventType: PilotEventType;
  handleOrId: string;
  isSynthetic?: boolean;
  topicId?: string;
  bloomLevel?: number;
  sessionCode?: string;
  metadata?: Record<string, string | number | boolean>;
}): PilotEventRecord | null {
  if (typeof window === "undefined" || params.isSynthetic) return null;

  const learnerPseudoId = makePseudonymousId(params.handleOrId);
  if (shouldDeduplicateEvent(params.eventType, learnerPseudoId, params.topicId)) {
    return null;
  }

  const now = Date.now();
  const safeEventId = `evt_${params.eventType.slice(0, 8)}_${now.toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  const record: PilotEventRecord = {
    eventId: safeEventId,
    eventType: params.eventType,
    learnerPseudoId,
    timestampMs: now,
    provenance: "live_app",
    ...(params.topicId ? { topicId: params.topicId.slice(0, 64) } : {}),
    ...(params.bloomLevel && params.bloomLevel >= 1 && params.bloomLevel <= 6
      ? { bloomLevel: Math.round(params.bloomLevel) }
      : {}),
    ...(params.sessionCode ? { sessionCode: params.sessionCode.slice(0, 32) } : {}),
    metadata: sanitizeTelemetryMetadata(params.metadata),
  };

  try {
    const existing = loadLocalPilotEvents();
    const updated = [record, ...existing].slice(0, 500);
    localStorage.setItem(PILOT_EVENTS_KEY, JSON.stringify(updated));
  } catch {}

  if (externalEventWriter) {
    externalEventWriter(record).catch(() => {});
  }

  return record;
}

export function aggregatePilotEvents(events: PilotEventRecord[]): AggregatedTelemetryStats {
  const countsByEvent = Object.fromEntries(
    PILOT_EVENT_TYPES.map((t) => [t, 0])
  ) as Record<PilotEventType, number>;
  const userSetsByEvent = Object.fromEntries(
    PILOT_EVENT_TYPES.map((t) => [t, new Set<string>()])
  ) as Record<PilotEventType, Set<string>>;
  const allLearners = new Set<string>();

  for (const ev of events) {
    if (!(ev.eventType in countsByEvent)) continue;
    countsByEvent[ev.eventType] += 1;
    userSetsByEvent[ev.eventType].add(ev.learnerPseudoId);
    allLearners.add(ev.learnerPseudoId);
  }

  const uniqueUsersByEvent = Object.fromEntries(
    PILOT_EVENT_TYPES.map((t) => [t, userSetsByEvent[t].size])
  ) as Record<PilotEventType, number>;

  const returningUsersRatePct =
    allLearners.size > 0
      ? Number(((uniqueUsersByEvent.user_returned / allLearners.size) * 100).toFixed(1))
      : null;

  return {
    totalEvents: events.length,
    uniqueLearnersCount: allLearners.size,
    countsByEvent,
    uniqueUsersByEvent,
    returningUsersRatePct,
  };
}

// ============================================================================
// Matched Pre-Test / Post-Test Learning Gain Analysis
// ============================================================================

export interface MatchedTrajectory {
  pseudonymId: string;
  grade: string;
  cohortCode: string;
  prePct: number;
  postPct: number;
  improvementPts: number;
  normalizedGainG: number | null;
  ceilingNote: string | null;
  totalAttempts: number;
}

export interface ScoreBucketRow {
  rangeLabel: string;
  preCount: number;
  postCount: number;
}

export interface MatchedAssessmentAnalysis {
  verified: boolean;
  totalRealRecords: number;
  matchedCount: number;
  unmatchedPreOnlyCount: number;
  avgPrePct: number | null;
  avgPostPct: number | null;
  absImprovementPts: number | null;
  avgNormalizedGainG: number | null;
  edgeCasesCeilingCount: number;
  trajectories: MatchedTrajectory[];
  distribution: ScoreBucketRow[];
  limitationNote: string;
}

export function analyzeMatchedAssessments(
  cohortRows?: PilotCohortRow[]
): MatchedAssessmentAnalysis {
  const rows = (cohortRows ?? loadRealPilotCohortRecords()).filter(
    (r) => !String(r.handle || "").includes("demo_synthetic") && !String(r.learnerId || "").includes("tanvir-09")
  );

  const unmatchedPreOnlyCount = rows.filter(
    (r) => r.avgPrePct !== null && r.avgPostPct === null
  ).length;

  const matched = rows.filter(
    (r): r is PilotCohortRow & { avgPrePct: number; avgPostPct: number } =>
      r.avgPrePct !== null && r.avgPostPct !== null && r.totalAttempts > 0
  );

  if (matched.length === 0) {
    return {
      verified: false,
      totalRealRecords: rows.length,
      matchedCount: 0,
      unmatchedPreOnlyCount,
      avgPrePct: null,
      avgPostPct: null,
      absImprovementPts: null,
      avgNormalizedGainG: null,
      edgeCasesCeilingCount: 0,
      trajectories: [],
      distribution: [],
      limitationNote:
        "No verified individual item-level matched Pre-Test and Post-Test score pairs are stored in the digital log yet. Although 30/40 (75.0%) users in the founder's reported baseline participated in pre and post checks, raw item scores were not digitally captured in this repo. Learning score improvement cannot be claimed as verified until matched learner attempts are recorded.",
    };
  }

  let preSum = 0;
  let postSum = 0;
  let gainSum = 0;
  let gainDenomCount = 0;
  let edgeCasesCeilingCount = 0;

  const trajectories: MatchedTrajectory[] = matched.map((r) => {
    const isCeiling = r.avgPrePct >= 100;
    const g = isCeiling ? null : computeNormalizedGain(r.avgPrePct, r.avgPostPct);
    preSum += r.avgPrePct;
    postSum += r.avgPostPct;
    if (isCeiling) {
      edgeCasesCeilingCount += 1;
    } else if (g !== null) {
      gainSum += g;
      gainDenomCount += 1;
    }
    return {
      pseudonymId: r.pseudonymId || makePseudonymousId(r.learnerId),
      grade: r.grade,
      cohortCode: r.cohortCode,
      prePct: r.avgPrePct,
      postPct: r.avgPostPct,
      improvementPts: Number((r.avgPostPct - r.avgPrePct).toFixed(1)),
      normalizedGainG: g,
      ceilingNote: isCeiling ? "Pre-test already at 100% ceiling; normalized gain denominator undefined." : null,
      totalAttempts: r.totalAttempts,
    };
  });

  const avgPrePct = Number((preSum / matched.length).toFixed(1));
  const avgPostPct = Number((postSum / matched.length).toFixed(1));
  const absImprovementPts = Number((avgPostPct - avgPrePct).toFixed(1));
  const avgNormalizedGainG =
    gainDenomCount > 0 ? Number((gainSum / gainDenomCount).toFixed(3)) : null;

  const buckets = [
    { label: "0-39%", min: 0, max: 39 },
    { label: "40-59%", min: 40, max: 59 },
    { label: "60-79%", min: 60, max: 79 },
    { label: "80-100%", min: 80, max: 100 },
  ];
  const distribution: ScoreBucketRow[] = buckets.map((b) => ({
    rangeLabel: b.label,
    preCount: trajectories.filter((t) => t.prePct >= b.min && t.prePct <= b.max).length,
    postCount: trajectories.filter((t) => t.postPct >= b.min && t.postPct <= b.max).length,
  }));

  return {
    verified: true,
    totalRealRecords: rows.length,
    matchedCount: matched.length,
    unmatchedPreOnlyCount,
    avgPrePct,
    avgPostPct,
    absImprovementPts,
    avgNormalizedGainG,
    edgeCasesCeilingCount,
    trajectories,
    distribution,
    limitationNote:
      edgeCasesCeilingCount > 0
        ? `${edgeCasesCeilingCount} learner(s) started at 100% pre-test ceiling and were excluded from mean normalized gain denominator per Hake (1998) edge-case convention.`
        : "Computed strictly from recorded non-synthetic learner sessions with completed Form A & Form B checks.",
  };
}

// ============================================================================
// Authentic User Feedback & Moderation Governance (Private vs Public Consent)
// ============================================================================

export type FeedbackModerationStatus = "pending_review" | "private_only" | "approved_public" | "rejected";

export type UsefulFeatureOption =
  | "3D Escape Lab"
  | "Adaptive Bloom Tutor"
  | "Khata Photo Check"
  | "PDF-to-3D Generator"
  | "Sathi Bangla Voice"
  | "Multiplayer Race";

export interface PilotFeedbackSubmission {
  feedbackId: string;
  learnerPseudoId: string;
  gradeBracket: "Class 1-5" | "Class 6-8" | "Class 9-10" | "Class 11-12" | "Other";
  learningExperience: 1 | 2 | 3 | 4 | 5;
  easeOfUse: 1 | 2 | 3 | 4 | 5;
  usefulFeature: UsefulFeatureOption;
  perceivedUnderstanding: 1 | 2 | 3 | 4 | 5;
  aiTutorUsefulness: 1 | 2 | 3 | 4 | 5;
  adaptiveExperience: 1 | 2 | 3 | 4 | 5;
  likelihoodToReturn: 1 | 2 | 3 | 4 | 5;
  writtenFeedback: string;
  suggestionsForImprovement: string;
  privacyNoticeAccepted: true;
  guardianConsentAccepted: boolean;
  publishConsent: boolean;
  status: FeedbackModerationStatus;
  createdAt: number;
  provenance: "user_submitted_feedback";
}

export function loadLocalPilotFeedback(): PilotFeedbackSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PILOT_FEEDBACK_KEY);
    const parsed = raw ? (JSON.parse(raw) as PilotFeedbackSubmission[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function submitPilotFeedback(input: {
  handleOrId: string;
  gradeBracket: PilotFeedbackSubmission["gradeBracket"];
  learningExperience: 1 | 2 | 3 | 4 | 5;
  easeOfUse: 1 | 2 | 3 | 4 | 5;
  usefulFeature: UsefulFeatureOption;
  perceivedUnderstanding: 1 | 2 | 3 | 4 | 5;
  aiTutorUsefulness: 1 | 2 | 3 | 4 | 5;
  adaptiveExperience: 1 | 2 | 3 | 4 | 5;
  likelihoodToReturn: 1 | 2 | 3 | 4 | 5;
  writtenFeedback: string;
  suggestionsForImprovement: string;
  privacyNoticeAccepted: boolean;
  guardianConsentAccepted: boolean;
  publishConsent: boolean;
}): { ok: boolean; error?: string; entry?: PilotFeedbackSubmission } {
  if (!input.privacyNoticeAccepted) {
    return { ok: false, error: "Please acknowledge the privacy & minors protection notice." };
  }
  const requiresGuardian = input.gradeBracket === "Class 1-5" || input.gradeBracket === "Class 6-8";
  if (requiresGuardian && !input.guardianConsentAccepted) {
    return {
      ok: false,
      error: "Guardian or school institutional consent confirmation is required for younger learners.",
    };
  }

  // Strip any accidental email, BD phone, or NID from written notes without altering voice
  const guardNote = runGuardrailAgent(input.writtenFeedback.trim());
  const guardSuggest = runGuardrailAgent(input.suggestionsForImprovement.trim());

  const entry: PilotFeedbackSubmission = {
    feedbackId: `fb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    learnerPseudoId: makePseudonymousId(input.handleOrId),
    gradeBracket: input.gradeBracket,
    learningExperience: input.learningExperience,
    easeOfUse: input.easeOfUse,
    usefulFeature: input.usefulFeature,
    perceivedUnderstanding: input.perceivedUnderstanding,
    aiTutorUsefulness: input.aiTutorUsefulness,
    adaptiveExperience: input.adaptiveExperience,
    likelihoodToReturn: input.likelihoodToReturn,
    writtenFeedback: guardNote.outcome.sanitizedText.slice(0, 1200),
    suggestionsForImprovement: guardSuggest.outcome.sanitizedText.slice(0, 1200),
    privacyNoticeAccepted: true,
    guardianConsentAccepted: input.guardianConsentAccepted,
    publishConsent: input.publishConsent,
    status: "pending_review",
    createdAt: Date.now(),
    provenance: "user_submitted_feedback",
  };

  if (typeof window !== "undefined") {
    const existing = loadLocalPilotFeedback();
    localStorage.setItem(PILOT_FEEDBACK_KEY, JSON.stringify([entry, ...existing].slice(0, 200)));
  }

  return { ok: true, entry };
}

export function moderatePilotFeedback(
  feedbackId: string,
  decision: "private_only" | "approved_public" | "rejected"
): PilotFeedbackSubmission[] {
  const list = loadLocalPilotFeedback();
  const updated = list.map((item) => {
    if (item.feedbackId !== feedbackId) return item;
    // Enforce consent gate: cannot publish without publishConsent === true
    if (decision === "approved_public" && !item.publishConsent) {
      return { ...item, status: "private_only" as const };
    }
    return { ...item, status: decision };
  });
  if (typeof window !== "undefined") {
    localStorage.setItem(PILOT_FEEDBACK_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function getApprovedPublicTestimonials(
  list?: PilotFeedbackSubmission[]
): PilotFeedbackSubmission[] {
  const items = list ?? loadLocalPilotFeedback();
  return items.filter(
    (item) =>
      item.status === "approved_public" &&
      item.publishConsent === true &&
      item.writtenFeedback.trim().length > 0
  );
}

// ============================================================================
// Structured Report CSV Export
// ============================================================================

export function generatePilotReportCsv(params: {
  telemetryStats: AggregatedTelemetryStats;
  matchedAnalysis: MatchedAssessmentAnalysis;
  feedbackCount: number;
  approvedTestimonialsCount: number;
}): string {
  const lines: string[] = [
    "Section,Metric,Count,Denominator,Percentage,Provenance,Verification_Notes",
  ];

  for (const m of REPORTED_USER_COHORT.metrics) {
    lines.push(
      `Reported_Baseline,"${m.labelEn}",${m.count},${m.denominator},${m.percentage}%,${m.provenance},"${m.verificationNote}"`
    );
  }

  for (const evType of PILOT_EVENT_TYPES) {
    lines.push(
      `Live_Telemetry,"${evType}",${params.telemetryStats.countsByEvent[evType]},${params.telemetryStats.uniqueUsersByEvent[evType]} unique users,,verified_system_telemetry,"Deduplicated session/event collection"`
    );
  }

  lines.push(
    `Matched_Learning_Gain,"Matched Pre+Post Learners",${params.matchedAnalysis.matchedCount},${params.matchedAnalysis.totalRealRecords},,"${params.matchedAnalysis.verified ? "verified_matched_assessment" : "pending_verification"}","${params.matchedAnalysis.limitationNote}"`
  );

  if (params.matchedAnalysis.verified) {
    lines.push(
      `Matched_Learning_Gain,"Avg Pre / Post / Abs Gain / Normalized Gain g",${params.matchedAnalysis.avgPrePct}% -> ${params.matchedAnalysis.avgPostPct}% (+${params.matchedAnalysis.absImprovementPts}pp | g=${params.matchedAnalysis.avgNormalizedGainG ?? "n/a"}),${params.matchedAnalysis.matchedCount},,verified_matched_assessment,"Excludes synthetic demo data"`
    );
  }

  lines.push(
    `Authentic_Feedback,"Total Feedback / Public Consented Approved",${params.feedbackCount},${params.approvedTestimonialsCount},,user_submitted_feedback,"Unedited authentic responses; separate from score gain"`
  );

  return lines.join("\n");
}
