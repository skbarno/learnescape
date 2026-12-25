/**
 * Teacher Validation Framework for LearnEscape (2–3 Real Teacher Reviewers)
 *
 * STRICT EVIDENCE & PRIVACY INVARIANTS:
 * 1. NEVER fabricate teacher reviewers, ratings, comments, issues, or approvals.
 * 2. Initial state starts with ZERO formalized digital reviews until actual teachers
 *    submit rubrics via /teacher-validation.
 * 3. Numerical rating (even 5/5) never equals automatic approval, and any Critical
 *    severity item blocks approval until fixed and independently re-validated.
 * 4. Application feature approval is blocked unless the reviewer checks that feature
 *    under inspected/tested tasks (`testedFeatures`).
 * 5. Original teacher feedback (`originalRating`, `originalComment`) is immutable
 *    throughout developer fixes & re-validation audit history.
 * 6. Public aggregates never expose reviewer names (without explicit consent), emails,
 *    phone numbers, or private comments.
 */

import { runGuardrailAgent } from "./ai-agents";
import { QUESTION_BANK, TOPIC_GRAPH } from "./rag-pipeline";

export type SeverityLevel = "Critical" | "High" | "Medium" | "Low";
export type RatingScale = 1 | 2 | 3 | 4 | 5 | "N/A";
export type ContentReviewStatus =
  | "Needs Revision"
  | "Ready Pending Overlap"
  | "Approved by Reviewer";

export type IssueWorkflowStatus =
  | "Submitted"
  | "Under review"
  | "Accepted"
  | "Rejected with reason"
  | "Fixed"
  | "Awaiting re-validation"
  | "Verified after correction";

export const RATING_LABELS: Record<Exclude<RatingScale, "N/A">, string> = {
  1: "1 = Unacceptable",
  2: "2 = Needs major revision",
  3: "3 = Acceptable with improvements",
  4: "4 = Good",
  5: "5 = Excellent",
};

export interface CriterionDefinition {
  code: string;
  label: string;
  description: string;
  requiredFeatureId?: string;
}

export const CONTENT_VALIDATION_CRITERIA: CriterionDefinition[] = [
  { code: "A", label: "A. Curriculum alignment", description: "Matches target NCTB / OpenStax syllabus chapter & standard." },
  { code: "B", label: "B. Factual accuracy", description: "Scientific laws, formulas, units, and constants are 100% accurate." },
  { code: "C", label: "C. Question quality", description: "Clear stem, unambiguous options, zero trick phrasing." },
  { code: "D", label: "D. Answer-key correctness", description: "Marked correct option / model answer matches solved truth." },
  { code: "E", label: "E. Explanation quality", description: "Step-by-step pedagogical rationale addresses misconceptions." },
  { code: "F", label: "F. Grade-level suitability", description: "Appropriate cognitive load for declared student class bracket." },
  { code: "G", label: "G. Difficulty appropriateness", description: "Matches stated difficulty tier & escape progression." },
  { code: "H", label: "H. Bloom's Taxonomy classification", description: "Question aligns authentically with stated L1-L6 Bloom tag." },
  { code: "I", label: "I. Bangla language quality", description: "Natural, grammatically clean, conjunct-safe standard Bangla." },
  { code: "J", label: "J. English language quality", description: "Clear academic English phrasing where applicable." },
];

export interface LiveFeatureTaskItem {
  featureId: string;
  name: string;
  route: string;
  verificationTask: string;
}

export const APPLICATION_TEST_FEATURES: LiveFeatureTaskItem[] = [
  {
    featureId: "nav_usability",
    name: "Overall Navigation & Student Workspace",
    route: "/app / /",
    verificationTask: "Navigate home, switch EN/BN, inspect student dashboard & breadcrumbs.",
  },
  {
    featureId: "adaptive_tutor",
    name: "AI Tutor, Explanation Clarity & Adaptive Decisions",
    route: "/app/tutor",
    verificationTask: "Answer 1 fast wrong (<3.5s) and 1 slow wrong (>14s) item; check Bloom/hint/reteach logic.",
  },
  {
    featureId: "pre_post_assessments",
    name: "Pre-Test / Post-Test Suitability & Learning Feedback",
    route: "/app/tutor",
    verificationTask: "Complete warm-up Form A and final Form B questions; inspect feedback & gain card.",
  },
  {
    featureId: "science_lab_3d",
    name: "3D Science Lab Educational Relevance",
    route: "/app/escape/phy-c9-ch01",
    verificationTask: "Open Science Lab Ch.1, test Whiteboard SI match, Vernier/Screw Gauge & CQ.",
  },
  {
    featureId: "pdf_to_3d",
    name: "PDF-to-3D Learning Mission Builder",
    route: "/app/my-games",
    verificationTask: "Generate a custom 5-station escape game from a textbook excerpt or prompt.",
  },
  {
    featureId: "bilingual_accessibility",
    name: "Bengali & English Experience + Accessibility",
    route: "/app/practice / /security",
    verificationTask: "Test EN/BN toggle, KaTeX formula legibility, Sathi voice captions & keyboard focus.",
  },
];

export const APPLICATION_EXPERIENCE_CRITERIA: CriterionDefinition[] = [
  { code: "APP-01", label: "Overall navigation", description: "Clarity of menus, orientation, and flow across pages.", requiredFeatureId: "nav_usability" },
  { code: "APP-02", label: "Student usability", description: "Ease of completing tasks independently without confusion.", requiredFeatureId: "nav_usability" },
  { code: "APP-03", label: "AI tutor response quality", description: "Grounded accuracy and helpfulness of AI tutor outputs.", requiredFeatureId: "adaptive_tutor" },
  { code: "APP-04", label: "Explanation clarity", description: "Readability and step-by-step pedagogical clarity.", requiredFeatureId: "adaptive_tutor" },
  { code: "APP-05", label: "Adaptive learning decisions", description: "Sensible slip vs gap handling by latency & accuracy.", requiredFeatureId: "adaptive_tutor" },
  { code: "APP-06", label: "Bloom's Taxonomy progression", description: "Logical escalation and step-down across Bloom levels.", requiredFeatureId: "adaptive_tutor" },
  { code: "APP-07", label: "Pre-Test/Post-Test suitability", description: "Comparable rigor and objective alignment of pre/post checks.", requiredFeatureId: "pre_post_assessments" },
  { code: "APP-08", label: "Learning feedback", description: "Actionable guidance shown after right/wrong answers.", requiredFeatureId: "pre_post_assessments" },
  { code: "APP-09", label: "3D Science Lab educational relevance", description: "Educational depth of lab stations vs pure distraction.", requiredFeatureId: "science_lab_3d" },
  { code: "APP-10", label: "PDF-to-3D learning mission usefulness", description: "Relevance and pedagogical soundness of generated missions.", requiredFeatureId: "pdf_to_3d" },
  { code: "APP-11", label: "Bengali experience", description: "Natural terminology, conjunct rendering, and voice clarity.", requiredFeatureId: "bilingual_accessibility" },
  { code: "APP-12", label: "English experience", description: "Clear bilingual fallback terminology across UI & tasks.", requiredFeatureId: "bilingual_accessibility" },
  { code: "APP-13", label: "Accessibility and usability", description: "Contrast, responsive mobile controls, captions & assistive support.", requiredFeatureId: "bilingual_accessibility" },
];

export interface AssignableContentItem {
  contentId: string;
  subject: string;
  grade: string;
  title: string;
  summary: string;
}

export const ASSIGNABLE_CONTENT_ITEMS: AssignableContentItem[] = [
  ...QUESTION_BANK.slice(0, 8).map((q) => {
    const topic = TOPIC_GRAPH.find((t) => t.topicId === q.topicId);
    const subj = topic?.subject || "Physics";
    return {
      contentId: q.id,
      subject: subj,
      grade: "Class 9-10",
      title: `${subj} · ${q.id} (Bloom L${q.bloomLevel})`,
      summary: q.promptEn,
    };
  }),
  {
    contentId: "lab-phy-c9-ch01-vernier",
    subject: "Physics",
    grade: "Class 9-10",
    title: "3D Lab Station 2: Vernier Caliper Measurement",
    summary: "Interactive 3D vernier caliper scale reading with least count 0.1 mm & SI conversion.",
  },
  {
    contentId: "lab-phy-c9-ch01-cq",
    subject: "Physics",
    grade: "Class 9-10",
    title: "3D Lab Station 5: 4-Part Creative Question (ক-ঘ)",
    summary: "Professor Desk multi-part analytical creative question with rubric keywords.",
  },
];

// ============================================================================
// Data Interfaces (Zero Fake Seeded Records)
// ============================================================================

export interface TeacherReviewerProfile {
  reviewerId: string; // e.g. tchr_01 (<= 3 real reviewers prioritized)
  realNamePrivate?: string; // Recorded ONLY privately when teacher explicitly consents
  teachingExperienceYears?: number;
  subjectExpertise: string;
  gradesTaught: string;
  qualifications?: string;
  institutionPrivate?: string; // Only with permission
  reviewDate: string; // YYYY-MM-DD
  consentPrivateRecord: boolean;
  consentPublicNameAttribution: boolean;
  createdAt: number;
}

export interface CriterionEvaluationEntry {
  criterionCode: string;
  rating: RatingScale;
  comment: string;
  suggestedCorrection: string;
  severity: SeverityLevel | "None";
  criterionStatus: "Satisfactory" | "Needs Attention";
}

export interface TeacherContentReview {
  reviewId: string;
  reviewerPseudoId: string;
  contentId: string;
  subject: string;
  grade: string;
  criteria: CriterionEvaluationEntry[];
  overallSeverity: SeverityLevel | "None";
  reviewStatus: ContentReviewStatus;
  generalNotes: string;
  createdAt: number;
}

export interface TeacherAppReview {
  reviewId: string;
  reviewerPseudoId: string;
  testedFeatures: string[];
  criteria: CriterionEvaluationEntry[];
  overallStatus: "Needs Revision" | "Approved";
  generalNotes: string;
  createdAt: number;
}

export interface AuditTrailEntry {
  timestampIso: string;
  actor: string;
  action: string;
  statusFrom: IssueWorkflowStatus | "None";
  statusTo: IssueWorkflowStatus;
  note: string;
}

export interface ReValidationRecord {
  reReviewerPseudoId: string;
  reReviewDate: string;
  implementedCorrectionSummary: string;
  newRating: RatingScale;
  comment: string;
  finalStatus: "Verified after correction" | "Needs Revision";
}

export interface TeacherValidationIssue {
  issueId: string; // ISS-...
  sourceType: "content" | "application";
  sourceReviewId: string;
  reviewerPseudoId: string;
  targetId: string; // contentId or criterion/featureId
  criterion: string;
  originalRating: RatingScale;
  originalComment: string; // IMMUTABLE
  severity: SeverityLevel;
  suggestedChange: string;
  developerAction: string;
  status: IssueWorkflowStatus;
  resolutionDate: string | null;
  reValidation: ReValidationRecord | null;
  auditTrail: AuditTrailEntry[];
  createdAt: number;
}

export interface OverlappingItemComparison {
  contentId: string;
  reviewerIds: string[];
  sharedCriterionCount: number;
  exactAgreementCount: number;
  withinOneAgreementCount: number;
  agreementRatePct: number | null;
  disagreements: {
    criterionCode: string;
    ratingsByReviewer: Record<string, RatingScale>;
  }[];
  hasUnresolvedCriticalError: boolean;
}

export interface PublicTeacherValidationSummary {
  updatedAt: number;
  ownerConfirmedContext: string;
  participatingReviewersCount: number;
  contentReviewersCount: number;
  appReviewersCount: number;
  subjectsReviewed: string[];
  contentItemsReviewedCount: number;
  contentReviewsSubmittedCount: number;
  appReviewsSubmittedCount: number;
  appFeaturesTestedCount: number;
  issuesIdentifiedCount: number;
  issuesResolvedCount: number;
  awaitingRevalidationCount: number;
  verifiedAfterCorrectionCount: number;
  criticalOpenCount: number;
  overlappingItemsCount: number;
  overallOverlapExactAgreementPct: number | null;
  overallOverlapWithinOnePct: number | null;
  approvedNamedEndorsements: {
    attributionLabel: string;
    subjectExpertise: string;
    quote: string;
    reviewDate: string;
  }[];
  limitationsNote: string;
}

// ============================================================================
// Storage Keys (Local + Sync Hooks)
// ============================================================================

const REVIEWERS_KEY = "learnescape_tval_reviewers_v1";
const CONTENT_REVIEWS_KEY = "learnescape_tval_content_v1";
const APP_REVIEWS_KEY = "learnescape_tval_app_v1";
const ISSUES_KEY = "learnescape_tval_issues_v1";

function safeParseList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadTeacherReviewers(): TeacherReviewerProfile[] {
  return safeParseList<TeacherReviewerProfile>(REVIEWERS_KEY);
}

export function loadTeacherContentReviews(): TeacherContentReview[] {
  return safeParseList<TeacherContentReview>(CONTENT_REVIEWS_KEY);
}

export function loadTeacherAppReviews(): TeacherAppReview[] {
  return safeParseList<TeacherAppReview>(APP_REVIEWS_KEY);
}

export function loadTeacherIssues(): TeacherValidationIssue[] {
  return safeParseList<TeacherValidationIssue>(ISSUES_KEY);
}

function scrubPrivateContactHints(text: string): string {
  return runGuardrailAgent(text || "").outcome.sanitizedText;
}

// ============================================================================
// Reviewer Registration (Max 2–3 Real Reviewers Supported Cleanly)
// ============================================================================

export function registerTeacherReviewer(input: {
  reviewerNumberHint?: 1 | 2 | 3;
  realNamePrivate?: string;
  teachingExperienceYears?: number;
  subjectExpertise: string;
  gradesTaught: string;
  qualifications?: string;
  institutionPrivate?: string;
  reviewDate?: string;
  consentPrivateRecord: boolean;
  consentPublicNameAttribution: boolean;
}): { ok: boolean; error?: string; profile?: TeacherReviewerProfile } {
  if (!input.consentPrivateRecord) {
    return {
      ok: false,
      error: "Reviewer must acknowledge privacy consent to store review records.",
    };
  }
  if (!input.subjectExpertise.trim() || !input.gradesTaught.trim()) {
    return {
      ok: false,
      error: "Subject expertise and grade levels taught are required.",
    };
  }

  const existing = loadTeacherReviewers();
  const nextNum = input.reviewerNumberHint || existing.length + 1;
  const reviewerId = `tchr_${String(nextNum).padStart(2, "0")}_${Date.now()
    .toString(36)
    .slice(-4)}`;

  const profile: TeacherReviewerProfile = {
    reviewerId,
    ...(input.realNamePrivate?.trim()
      ? { realNamePrivate: scrubPrivateContactHints(input.realNamePrivate.trim()).slice(0, 80) }
      : {}),
    ...(typeof input.teachingExperienceYears === "number" && input.teachingExperienceYears >= 0
      ? { teachingExperienceYears: Math.min(60, Math.round(input.teachingExperienceYears)) }
      : {}),
    subjectExpertise: scrubPrivateContactHints(input.subjectExpertise.trim()).slice(0, 120),
    gradesTaught: scrubPrivateContactHints(input.gradesTaught.trim()).slice(0, 64),
    ...(input.qualifications?.trim()
      ? { qualifications: scrubPrivateContactHints(input.qualifications.trim()).slice(0, 120) }
      : {}),
    ...(input.institutionPrivate?.trim()
      ? { institutionPrivate: scrubPrivateContactHints(input.institutionPrivate.trim()).slice(0, 120) }
      : {}),
    reviewDate: input.reviewDate || new Date().toISOString().slice(0, 10),
    consentPrivateRecord: true,
    consentPublicNameAttribution: Boolean(input.consentPublicNameAttribution && input.realNamePrivate?.trim()),
    createdAt: Date.now(),
  };

  if (typeof window !== "undefined") {
    localStorage.setItem(REVIEWERS_KEY, JSON.stringify([...existing, profile]));
  }
  return { ok: true, profile };
}

// ============================================================================
// Content Review & Automatic Issue Creation
// ============================================================================

const SEVERITY_RANK: Record<SeverityLevel | "None", number> = {
  None: 0,
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
};

export function submitTeacherContentReview(input: {
  reviewerPseudoId: string;
  contentId: string;
  subject: string;
  grade: string;
  criteria: CriterionEvaluationEntry[];
  reviewStatus: ContentReviewStatus;
  generalNotes: string;
}): {
  ok: boolean;
  error?: string;
  review?: TeacherContentReview;
  createdIssues?: TeacherValidationIssue[];
} {
  if (!/^tchr_[A-Za-z0-9_-]{2,24}$/.test(input.reviewerPseudoId)) {
    return { ok: false, error: "Valid registered pseudonymous reviewer ID (`tchr_...`) is required." };
  }
  if (!input.criteria || input.criteria.length === 0) {
    return { ok: false, error: "At least one criterion rating must be supplied." };
  }

  let maxSev: SeverityLevel | "None" = "None";
  for (const c of input.criteria) {
    if (SEVERITY_RANK[c.severity] > SEVERITY_RANK[maxSev]) {
      maxSev = c.severity;
    }
  }

  // Rule: A Critical severity finding CANNOT be marked Approved by Reviewer
  if (maxSev === "Critical" && input.reviewStatus === "Approved by Reviewer") {
    return {
      ok: false,
      error:
        "Critical educational error detected. Numerical scores cannot override a Critical finding; set status to 'Needs Revision' until fixed and re-validated.",
    };
  }

  const cleanNotes = scrubPrivateContactHints(input.generalNotes.trim()).slice(0, 1200);
  const sanitizedCriteria = input.criteria.map((c) => ({
    ...c,
    comment: scrubPrivateContactHints(c.comment.trim()).slice(0, 1200),
    suggestedCorrection: scrubPrivateContactHints(c.suggestedCorrection.trim()).slice(0, 1200),
  }));

  const now = Date.now();
  const reviewId = `tcr_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const review: TeacherContentReview = {
    reviewId,
    reviewerPseudoId: input.reviewerPseudoId,
    contentId: input.contentId,
    subject: input.subject,
    grade: input.grade,
    criteria: sanitizedCriteria,
    overallSeverity: maxSev,
    reviewStatus: input.reviewStatus,
    generalNotes: cleanNotes,
    createdAt: now,
  };

  // Spawn formal tracked issues for any severity != None OR low rating (<= 3)
  const createdIssues: TeacherValidationIssue[] = [];
  for (const c of sanitizedCriteria) {
    const lowNumeric = typeof c.rating === "number" && c.rating <= 3;
    const hasIssue = c.severity !== "None" || lowNumeric || c.suggestedCorrection.length > 0;
    if (!hasIssue) continue;

    const sev: SeverityLevel =
      c.severity !== "None" ? c.severity : typeof c.rating === "number" && c.rating <= 1 ? "Critical" : "Medium";

    createdIssues.push({
      issueId: `ISS-${now.toString(36).toUpperCase()}-${c.criterionCode}`,
      sourceType: "content",
      sourceReviewId: reviewId,
      reviewerPseudoId: input.reviewerPseudoId,
      targetId: input.contentId,
      criterion: c.criterionCode,
      originalRating: c.rating,
      originalComment: c.comment || `Criterion ${c.criterionCode} flagged (${String(c.rating)}).`,
      severity: sev,
      suggestedChange: c.suggestedCorrection || "Review and revise aligned content.",
      developerAction: "",
      status: "Submitted",
      resolutionDate: null,
      reValidation: null,
      auditTrail: [
        {
          timestampIso: new Date(now).toISOString(),
          actor: input.reviewerPseudoId,
          action: "Initial issue logged from Teacher Content Review",
          statusFrom: "None",
          statusTo: "Submitted",
          note: `${sev} issue on ${input.contentId} criterion ${c.criterionCode}`,
        },
      ],
      createdAt: now,
    });
  }

  if (typeof window !== "undefined") {
    const prevReviews = loadTeacherContentReviews();
    localStorage.setItem(CONTENT_REVIEWS_KEY, JSON.stringify([review, ...prevReviews]));
    if (createdIssues.length > 0) {
      const prevIssues = loadTeacherIssues();
      localStorage.setItem(ISSUES_KEY, JSON.stringify([...createdIssues, ...prevIssues]));
    }
  }

  return { ok: true, review, createdIssues };
}

// ============================================================================
// Application & Learning Experience Review (With Tested-Feature Gate!)
// ============================================================================

export function submitTeacherAppReview(input: {
  reviewerPseudoId: string;
  testedFeatures: string[];
  criteria: CriterionEvaluationEntry[];
  overallStatus: "Needs Revision" | "Approved";
  generalNotes: string;
}): {
  ok: boolean;
  error?: string;
  review?: TeacherAppReview;
  createdIssues?: TeacherValidationIssue[];
} {
  if (!/^tchr_[A-Za-z0-9_-]{2,24}$/.test(input.reviewerPseudoId)) {
    return { ok: false, error: "Valid registered pseudonymous reviewer ID (`tchr_...`) is required." };
  }
  if (!input.testedFeatures || input.testedFeatures.length === 0) {
    return {
      ok: false,
      error: "Please select at least one live application feature you actually tested before submitting.",
    };
  }

  // Enforce Section 4 rule: Do NOT allow reviewers to rate/approve features they did not inspect!
  const testedSet = new Set(input.testedFeatures);
  for (const c of input.criteria) {
    const def = APPLICATION_EXPERIENCE_CRITERIA.find((d) => d.code === c.criterionCode);
    if (c.rating !== "N/A" && def?.requiredFeatureId && !testedSet.has(def.requiredFeatureId)) {
      return {
        ok: false,
        error: `Cannot assign a rating to "${def.label}" (${c.criterionCode}) without testing the corresponding live workflow first. Set it to N/A or test the feature.`,
      };
    }
    if (c.severity === "Critical" && input.overallStatus === "Approved") {
      return {
        ok: false,
        error: "Cannot mark application Approved while any Critical issue exists.",
      };
    }
  }

  if (input.overallStatus === "Approved" && testedSet.size < APPLICATION_TEST_FEATURES.length) {
    return {
      ok: false,
      error:
        "Full application Approval requires testing all 6 listed workflows first; otherwise keep status as 'Needs Revision' or inspect remaining workflows.",
    };
  }

  const now = Date.now();
  const reviewId = `tar_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const sanitizedCriteria = input.criteria.map((c) => ({
    ...c,
    comment: scrubPrivateContactHints(c.comment.trim()).slice(0, 1200),
    suggestedCorrection: scrubPrivateContactHints(c.suggestedCorrection.trim()).slice(0, 1200),
  }));

  const review: TeacherAppReview = {
    reviewId,
    reviewerPseudoId: input.reviewerPseudoId,
    testedFeatures: Array.from(testedSet),
    criteria: sanitizedCriteria,
    overallStatus: input.overallStatus,
    generalNotes: scrubPrivateContactHints(input.generalNotes.trim()).slice(0, 1200),
    createdAt: now,
  };

  const createdIssues: TeacherValidationIssue[] = [];
  for (const c of sanitizedCriteria) {
    if (c.rating === "N/A") continue;
    const lowNumeric = typeof c.rating === "number" && c.rating <= 3;
    const hasIssue = c.severity !== "None" || lowNumeric || c.suggestedCorrection.length > 0;
    if (!hasIssue) continue;

    const sev: SeverityLevel =
      c.severity !== "None" ? c.severity : typeof c.rating === "number" && c.rating <= 1 ? "Critical" : "Medium";

    createdIssues.push({
      issueId: `ISS-${now.toString(36).toUpperCase()}-${c.criterionCode}`,
      sourceType: "application",
      sourceReviewId: reviewId,
      reviewerPseudoId: input.reviewerPseudoId,
      targetId: c.criterionCode,
      criterion: c.criterionCode,
      originalRating: c.rating,
      originalComment: c.comment || `Application criterion ${c.criterionCode} flagged (${String(c.rating)}).`,
      severity: sev,
      suggestedChange: c.suggestedCorrection || "Inspect UI workflow and refine clarity.",
      developerAction: "",
      status: "Submitted",
      resolutionDate: null,
      reValidation: null,
      auditTrail: [
        {
          timestampIso: new Date(now).toISOString(),
          actor: input.reviewerPseudoId,
          action: "Initial issue logged from Teacher App Review",
          statusFrom: "None",
          statusTo: "Submitted",
          note: `${sev} issue on ${c.criterionCode}`,
        },
      ],
      createdAt: now,
    });
  }

  if (typeof window !== "undefined") {
    const prevApp = loadTeacherAppReviews();
    localStorage.setItem(APP_REVIEWS_KEY, JSON.stringify([review, ...prevApp]));
    if (createdIssues.length > 0) {
      const prevIssues = loadTeacherIssues();
      localStorage.setItem(ISSUES_KEY, JSON.stringify([...createdIssues, ...prevIssues]));
    }
  }

  return { ok: true, review, createdIssues };
}

// ============================================================================
// Issue Lifecycle & Re-Validation (Original Feedback Preserved Immutably)
// ============================================================================

export function updateTeacherIssueStatus(params: {
  issueId: string;
  actor: string;
  nextStatus: Exclude<IssueWorkflowStatus, "Verified after correction">;
  developerAction: string;
  note?: string;
  currentIssues?: TeacherValidationIssue[];
}): { ok: boolean; error?: string; issues: TeacherValidationIssue[] } {
  const local = loadTeacherIssues();
  const mergedMap = new Map(local.map((x) => [x.issueId, x]));
  if (params.currentIssues) {
    for (const r of params.currentIssues) mergedMap.set(r.issueId, r);
  }
  const list = Array.from(mergedMap.values());
  let found = false;
  const updated = list.map((iss) => {
    if (iss.issueId !== params.issueId) return iss;
    found = true;
    const nowIso = new Date().toISOString();
    const isResolvedStep =
      params.nextStatus === "Fixed" ||
      params.nextStatus === "Awaiting re-validation" ||
      params.nextStatus === "Rejected with reason";

    return {
      ...iss,
      // originalRating and originalComment are NEVER overwritten
      developerAction: params.developerAction.trim() || iss.developerAction || "",
      status: params.nextStatus,
      resolutionDate: isResolvedStep ? iss.resolutionDate || nowIso.slice(0, 10) : iss.resolutionDate,
      auditTrail: [
        ...(Array.isArray(iss.auditTrail) ? iss.auditTrail : []),
        {
          timestampIso: nowIso,
          actor: params.actor,
          action: params.developerAction.trim() || `Status updated to ${params.nextStatus}`,
          statusFrom: iss.status,
          statusTo: params.nextStatus,
          note: params.note?.trim() || params.developerAction.trim() || "-",
        },
      ],
    };
  });

  if (!found) {
    return { ok: false, error: `Issue ${params.issueId} not found.`, issues: list };
  }
  if (typeof window !== "undefined") {
    localStorage.setItem(ISSUES_KEY, JSON.stringify(updated));
  }
  return { ok: true, issues: updated };
}

export function reValidateTeacherIssue(params: {
  issueId: string;
  reReviewerPseudoId: string;
  newRating: RatingScale;
  comment: string;
  passed: boolean;
  currentIssues?: TeacherValidationIssue[];
}): { ok: boolean; error?: string; issues: TeacherValidationIssue[] } {
  if (!/^tchr_[A-Za-z0-9_-]{2,24}$/.test(params.reReviewerPseudoId)) {
    return {
      ok: false,
      error: "Re-validation must be recorded under a valid pseudonymous reviewer ID (`tchr_...`).",
      issues: loadTeacherIssues(),
    };
  }
  if (params.passed && typeof params.newRating === "number" && params.newRating < 3) {
    return {
      ok: false,
      error: "Cannot verify fix after correction when re-review score remains below 3.",
      issues: loadTeacherIssues(),
    };
  }

  const local = loadTeacherIssues();
  const mergedMap = new Map(local.map((x) => [x.issueId, x]));
  if (params.currentIssues) {
    for (const r of params.currentIssues) mergedMap.set(r.issueId, r);
  }
  const list = Array.from(mergedMap.values());
  let found = false;
  const nowIso = new Date().toISOString();
  const updated = list.map((iss) => {
    if (iss.issueId !== params.issueId) return iss;
    found = true;
    const finalStatus: IssueWorkflowStatus = params.passed ? "Verified after correction" : "Submitted";

    return {
      ...iss,
      // originalRating & originalComment preserved immutably!
      status: finalStatus,
      resolutionDate: params.passed ? iss.resolutionDate || nowIso.slice(0, 10) : null,
      reValidation: {
        reReviewerPseudoId: params.reReviewerPseudoId,
        reReviewDate: nowIso.slice(0, 10),
        implementedCorrectionSummary: iss.developerAction || "Submitted correction",
        newRating: params.newRating,
        comment: scrubPrivateContactHints(params.comment.trim()).slice(0, 1000),
        finalStatus: params.passed ? ("Verified after correction" as const) : ("Needs Revision" as const),
      },
      auditTrail: [
        ...(Array.isArray(iss.auditTrail) ? iss.auditTrail : []),
        {
          timestampIso: nowIso,
          actor: params.reReviewerPseudoId,
          action: params.passed ? "Teacher Re-Validation Passed" : "Re-Validation Rejected (Needs further work)",
          statusFrom: iss.status,
          statusTo: finalStatus,
          note: scrubPrivateContactHints(params.comment.trim()).slice(0, 300) || "-",
        },
      ],
    };
  });

  if (!found) {
    return { ok: false, error: `Issue ${params.issueId} not found.`, issues: list };
  }
  if (typeof window !== "undefined") {
    localStorage.setItem(ISSUES_KEY, JSON.stringify(updated));
  }
  return { ok: true, issues: updated };
}

// ============================================================================
// Independent Overlap Agreement & Public Privacy-Safe Aggregator
// ============================================================================

export function computeOverlappingAgreement(
  contentReviews: TeacherContentReview[],
  issues: TeacherValidationIssue[]
): OverlappingItemComparison[] {
  const byContent = new Map<string, TeacherContentReview[]>();
  for (const r of contentReviews) {
    const arr = byContent.get(r.contentId) || [];
    arr.push(r);
    byContent.set(r.contentId, arr);
  }

  const out: OverlappingItemComparison[] = [];
  for (const [contentId, reviews] of byContent.entries()) {
    // Only distinct independent reviewers qualify
    const byReviewer = new Map<string, TeacherContentReview>();
    for (const rev of reviews) {
      if (!byReviewer.has(rev.reviewerPseudoId)) {
        byReviewer.set(rev.reviewerPseudoId, rev);
      }
    }
    if (byReviewer.size < 2) continue;

    const reviewerIds = Array.from(byReviewer.keys());
    const first = byReviewer.get(reviewerIds[0])!;
    const second = byReviewer.get(reviewerIds[1])!;

    let sharedCriterionCount = 0;
    let exactAgreementCount = 0;
    let withinOneAgreementCount = 0;
    const disagreements: OverlappingItemComparison["disagreements"] = [];

    const firstCriteria = Array.isArray(first?.criteria) ? first.criteria : [];
    const secondCriteria = Array.isArray(second?.criteria) ? second.criteria : [];

    for (const c1 of firstCriteria) {
      const c2 = secondCriteria.find((x) => x.criterionCode === c1.criterionCode);
      if (!c2) continue;
      if (typeof c1.rating !== "number" || typeof c2.rating !== "number") continue;

      sharedCriterionCount += 1;
      const diff = Math.abs(c1.rating - c2.rating);
      if (diff === 0) exactAgreementCount += 1;
      if (diff <= 1) withinOneAgreementCount += 1;
      if (diff > 1) {
        disagreements.push({
          criterionCode: c1.criterionCode,
          ratingsByReviewer: {
            [reviewerIds[0]]: c1.rating,
            [reviewerIds[1]]: c2.rating,
          },
        });
      }
    }

    const hasUnresolvedCriticalError = issues.some(
      (iss) =>
        iss.targetId === contentId &&
        iss.severity === "Critical" &&
        iss.status !== "Verified after correction" &&
        iss.status !== "Rejected with reason"
    );

    out.push({
      contentId,
      reviewerIds,
      sharedCriterionCount,
      exactAgreementCount,
      withinOneAgreementCount,
      agreementRatePct:
        sharedCriterionCount > 0
          ? Number(((exactAgreementCount / sharedCriterionCount) * 100).toFixed(1))
          : null,
      disagreements,
      hasUnresolvedCriticalError,
    });
  }
  return out;
}

export function buildPublicTeacherValidationSummary(params?: {
  reviewers?: TeacherReviewerProfile[];
  contentReviews?: TeacherContentReview[];
  appReviews?: TeacherAppReview[];
  issues?: TeacherValidationIssue[];
}): PublicTeacherValidationSummary {
  const reviewers = params?.reviewers ?? loadTeacherReviewers();
  const contentReviews = params?.contentReviews ?? loadTeacherContentReviews();
  const appReviews = params?.appReviews ?? loadTeacherAppReviews();
  const issues = params?.issues ?? loadTeacherIssues();

  const contentReviewerIds = new Set(contentReviews.map((r) => r.reviewerPseudoId));
  const appReviewerIds = new Set(appReviews.map((r) => r.reviewerPseudoId));
  const allActiveReviewerIds = new Set([
    ...reviewers.map((r) => r.reviewerId),
    ...contentReviewerIds,
    ...appReviewerIds,
  ]);

  const subjectsReviewed = Array.from(
    new Set([
      ...contentReviews.map((r) => r.subject),
      ...reviewers.map((r) => r.subjectExpertise),
    ].filter(Boolean))
  );

  const uniqueItemsReviewed = new Set(contentReviews.map((r) => r.contentId));
  const uniqueFeaturesTested = new Set(
    appReviews.flatMap((r) => (Array.isArray(r.testedFeatures) ? r.testedFeatures : []))
  );

  const issuesResolvedCount = issues.filter(
    (i) => i.status === "Fixed" || i.status === "Verified after correction"
  ).length;
  const awaitingRevalidationCount = issues.filter(
    (i) => i.status === "Awaiting re-validation" || i.status === "Fixed"
  ).length;
  const verifiedAfterCorrectionCount = issues.filter(
    (i) => i.status === "Verified after correction"
  ).length;
  const criticalOpenCount = issues.filter(
    (i) =>
      i.severity === "Critical" &&
      i.status !== "Verified after correction" &&
      i.status !== "Rejected with reason"
  ).length;

  const overlaps = computeOverlappingAgreement(contentReviews, issues);
  const totalShared = overlaps.reduce((s, o) => s + o.sharedCriterionCount, 0);
  const totalExact = overlaps.reduce((s, o) => s + o.exactAgreementCount, 0);
  const totalWithinOne = overlaps.reduce((s, o) => s + o.withinOneAgreementCount, 0);

  // Only include quotes/names where reviewer explicitly consented to public name attribution
  const approvedNamedEndorsements = reviewers
    .filter((r) => r.consentPublicNameAttribution && r.realNamePrivate)
    .map((r) => {
      const latestNote =
        contentReviews.find((c) => c.reviewerPseudoId === r.reviewerId && c.generalNotes)?.generalNotes ||
        appReviews.find((a) => a.reviewerPseudoId === r.reviewerId && a.generalNotes)?.generalNotes ||
        "";
      return latestNote
        ? {
            attributionLabel: r.realNamePrivate as string,
            subjectExpertise: r.subjectExpertise,
            quote: latestNote,
            reviewDate: r.reviewDate,
          }
        : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    updatedAt: Date.now(),
    ownerConfirmedContext:
      "Project owner confirmed 2–3 real teachers reviewed content & app usability verbally/informally; structured digital logs below start strictly from verified written rubric submissions (zero fabricated reviews).",
    participatingReviewersCount: allActiveReviewerIds.size,
    contentReviewersCount: contentReviewerIds.size,
    appReviewersCount: appReviewerIds.size,
    subjectsReviewed,
    contentItemsReviewedCount: uniqueItemsReviewed.size,
    contentReviewsSubmittedCount: contentReviews.length,
    appReviewsSubmittedCount: appReviews.length,
    appFeaturesTestedCount: uniqueFeaturesTested.size,
    issuesIdentifiedCount: issues.length,
    issuesResolvedCount,
    awaitingRevalidationCount,
    verifiedAfterCorrectionCount,
    criticalOpenCount,
    overlappingItemsCount: overlaps.length,
    overallOverlapExactAgreementPct:
      totalShared > 0 ? Number(((totalExact / totalShared) * 100).toFixed(1)) : null,
    overallOverlapWithinOnePct:
      totalShared > 0 ? Number(((totalWithinOne / totalShared) * 100).toFixed(1)) : null,
    approvedNamedEndorsements,
    limitationsNote:
      totalShared > 0
        ? `Descriptive agreement computed across ${overlaps.length} overlapping item(s). With <=3 reviewers, agreement rates are diagnostic quality checks, not statistically generalizable inter-rater reliability.`
        : "Formal written digital rubrics and overlapping dual-teacher comparisons are collected here as reviewers complete structured submissions.",
  };
}
