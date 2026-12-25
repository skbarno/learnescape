"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/shared/ToastProvider";
import {
  listApprovedTestimonialsFromFirestore,
  listPilotEventsFromFirestore,
  submitPilotFeedbackToFirestore,
} from "@/lib/firebase-client";
import {
  AggregatedTelemetryStats,
  MatchedAssessmentAnalysis,
  PILOT_EVENT_TYPES,
  PilotFeedbackSubmission,
  REPORTED_USER_COHORT,
  UsefulFeatureOption,
  aggregatePilotEvents,
  analyzeMatchedAssessments,
  getApprovedPublicTestimonials,
  loadLocalPilotEvents,
  loadLocalPilotFeedback,
  submitPilotFeedback,
} from "@/lib/pilot-evidence";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/shared/FormField";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileText,
  MessageSquareQuote,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const FEATURE_OPTIONS: UsefulFeatureOption[] = [
  "3D Escape Lab",
  "Adaptive Bloom Tutor",
  "Khata Photo Check",
  "PDF-to-3D Generator",
  "Sathi Bangla Voice",
  "Multiplayer Race",
];

function RatingSelect({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: 1 | 2 | 3 | 4 | 5;
  onChange: (v: 1 | 2 | 3 | 4 | 5) => void;
}) {
  return (
    <FormField id={id} label={label}>
      <Select
        id={id}
        value={String(value)}
        onChange={(e) => onChange(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
      >
        <option value="5">5 - Strongly Positive / Very High</option>
        <option value="4">4 - Positive / Helpful</option>
        <option value="3">3 - Neutral / Moderate</option>
        <option value="2">2 - Needs Improvement</option>
        <option value="1">1 - Poor / Difficult</option>
      </Select>
    </FormField>
  );
}

export function PilotEvidenceView() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [telemetryLoading, setTelemetryLoading] = useState(true);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);
  const [telemetryStats, setTelemetryStats] = useState<AggregatedTelemetryStats>(() =>
    aggregatePilotEvents([])
  );
  const [matchedAnalysis, setMatchedAnalysis] = useState<MatchedAssessmentAnalysis>(() =>
    analyzeMatchedAssessments([])
  );
  const [publicTestimonials, setPublicTestimonials] = useState<PilotFeedbackSubmission[]>([]);

  // Feedback form state
  const [gradeBracket, setGradeBracket] =
    useState<PilotFeedbackSubmission["gradeBracket"]>("Class 9-10");
  const [learningExperience, setLearningExperience] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [easeOfUse, setEaseOfUse] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [usefulFeature, setUsefulFeature] = useState<UsefulFeatureOption>("Adaptive Bloom Tutor");
  const [perceivedUnderstanding, setPerceivedUnderstanding] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [aiTutorUsefulness, setAiTutorUsefulness] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [adaptiveExperience, setAdaptiveExperience] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [likelihoodToReturn, setLikelihoodToReturn] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [writtenFeedback, setWrittenFeedback] = useState("");
  const [suggestionsForImprovement, setSuggestionsForImprovement] = useState("");
  const [privacyNoticeAccepted, setPrivacyNoticeAccepted] = useState(false);
  const [guardianConsentAccepted, setGuardianConsentAccepted] = useState(false);
  const [publishConsent, setPublishConsent] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const loadAllEvidence = useCallback(async () => {
    setTelemetryLoading(true);
    setTelemetryError(null);
    try {
      const localEvents = loadLocalPilotEvents();
      const [remoteEvents, remoteTestimonials] = await Promise.all([
        listPilotEventsFromFirestore(200),
        listApprovedTestimonialsFromFirestore(),
      ]);

      // Merge deduplicated by eventId without duplicating counts
      const eventMap = new Map(localEvents.map((e) => [e.eventId, e]));
      for (const re of remoteEvents) {
        if (re?.eventId && !eventMap.has(re.eventId)) {
          eventMap.set(re.eventId, re);
        }
      }
      setTelemetryStats(aggregatePilotEvents(Array.from(eventMap.values())));
      setMatchedAnalysis(analyzeMatchedAssessments());

      const localApproved = getApprovedPublicTestimonials(loadLocalPilotFeedback());
      const testMap = new Map(localApproved.map((t) => [t.feedbackId, t]));
      for (const rt of remoteTestimonials) {
        if (rt?.feedbackId && !testMap.has(rt.feedbackId)) {
          testMap.set(rt.feedbackId, rt);
        }
      }
      setPublicTestimonials(Array.from(testMap.values()));
    } catch {
      setTelemetryError("Could not reach remote Firestore telemetry; displaying local verified browser store.");
      setTelemetryStats(aggregatePilotEvents(loadLocalPilotEvents()));
      setMatchedAnalysis(analyzeMatchedAssessments());
    } finally {
      setTelemetryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllEvidence();
  }, [loadAllEvidence]);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);
    setSubmittingFeedback(true);

    const res = submitPilotFeedback({
      handleOrId: user?.username || `guest_${Date.now().toString(36)}`,
      gradeBracket,
      learningExperience,
      easeOfUse,
      usefulFeature,
      perceivedUnderstanding,
      aiTutorUsefulness,
      adaptiveExperience,
      likelihoodToReturn,
      writtenFeedback,
      suggestionsForImprovement,
      privacyNoticeAccepted,
      guardianConsentAccepted,
      publishConsent,
    });

    if (!res.ok || !res.entry) {
      setFeedbackError(res.error || "Unable to submit feedback.");
      setSubmittingFeedback(false);
      return;
    }

    const syncedRemote = await submitPilotFeedbackToFirestore(res.entry);
    toast({
      title: "Feedback recorded cleanly",
      description: syncedRemote
        ? "Saved privately to moderation queue & synced to Firestore (`pilot_feedback`)."
        : "Saved privately to moderation queue (`/admin` Feedback Review).",
      variant: "success",
    });

    setWrittenFeedback("");
    setSuggestionsForImprovement("");
    setPublishConsent(false);
    setSubmittingFeedback(false);
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <PageHeader
          badge="AIBC 2026 Challenge 3.1 - Transparent Pilot Validation"
          title="Pilot Evidence & Telemetry Analytics"
          description="Separates founder-reported 40-user early adoption counts from live pseudonymous Firestore product telemetry and matched assessment score records."
          actions={
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={loadAllEvidence} className="gap-1.5">
                <RefreshCw className={`h-3.5 w-3.5 ${telemetryLoading ? "animate-spin" : ""}`} />
                <span>Refresh Live Telemetry</span>
              </Button>
              <Button asChild size="sm" className="gap-1.5">
                <Link href="/pilot-evidence/report">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Full Report &amp; PDF/CSV Export</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          }
        />

        {/* Provenance Legend Banner */}
        <Card className="border-amber-500/35 bg-amber-500/5">
          <CardContent className="p-4 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold text-foreground">
                  Evidence Integrity &amp; Data Provenance Standard
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  <strong>Amber cards (`Owner-Reported`):</strong> Early 40-user summary supplied by the founder before automated event logging existed (aggregate percentages shown clearly with denominator `40`).{" "}
                  <strong>Emerald cards (`Live Telemetry`):</strong> Pseudonymous events captured directly in Firestore &amp; client instrumentation (`pilot_events`). Simulated benchmarks (`/demo`) are never mixed here.
                </p>
              </div>
            </div>
            <Badge variant="warning" className="shrink-0 w-fit">
              Zero Fabricated Scores
            </Badge>
          </CardContent>
        </Card>

        {/* A. Pilot Overview */}
        <section aria-labelledby="pilot-overview-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="pilot-overview-heading" className="text-lg font-bold text-foreground">
                A. Pilot Overview (Reported Early Cohort, N = {REPORTED_USER_COHORT.totalReportedUsers})
              </h2>
              <p className="text-xs text-muted-foreground">
                {REPORTED_USER_COHORT.explanation}
              </p>
            </div>
            <Badge variant="warning">Owner-Reported Baseline · Denominator: 40</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="border-border">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge variant="warning">Owner-Reported</Badge>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </div>
                <CardTitle className="text-sm pt-1">Total Reported User Base</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-3xl font-bold font-mono text-foreground">
                  {REPORTED_USER_COHORT.totalReportedUsers}
                </div>
                <Progress value={100} className="h-2" />
                <p className="text-[11px] text-muted-foreground">
                  Reported total cohort denominator (`100%` baseline reference).
                </p>
              </CardContent>
            </Card>

            {REPORTED_USER_COHORT.metrics.map((m) => (
              <Card key={m.key} className="border-border">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="warning">Owner-Reported (Unverified)</Badge>
                    <span className="font-mono text-xs font-semibold text-amber-500">
                      {m.count}/{m.denominator}
                    </span>
                  </div>
                  <CardTitle className="text-sm pt-1">{m.labelEn}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-bold font-mono text-foreground">
                      {m.percentage}%
                    </span>
                    <span className="text-xs text-muted-foreground">{m.count} users</span>
                  </div>
                  <Progress value={m.percentage} className="h-2" />
                  <p className="text-[11px] text-muted-foreground">{m.verificationNote}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* B. User Engagement Analysis (Clean Visual Funnel + Denominator Disclosure) */}
        <section aria-labelledby="engagement-heading" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle id="engagement-heading" className="text-base flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  <span>B. User Engagement &amp; Retention Funnel (Owner-Reported, n / 40)</span>
                </CardTitle>
                <Badge variant="outline" className="font-mono text-[11px]">
                  Source: Founder Cohort Tally · Denominator = 40
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Descriptive conversion rates across the reported 40-user group. Displayed as reported headcounts rather than item-verified telemetry.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {REPORTED_USER_COHORT.metrics.map((m) => (
                <div key={m.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">{m.labelEn}</span>
                    <span className="font-mono text-muted-foreground">
                      <strong className="text-foreground">{m.count}</strong> / {m.denominator} ({m.percentage}%)
                    </span>
                  </div>
                  <div className="h-5 w-full rounded-md bg-muted/40 overflow-hidden border border-border/60">
                    <div
                      className="h-full bg-amber-500/75 transition-all"
                      style={{ width: `${m.percentage}%` }}
                      role="img"
                      aria-label={`${m.labelEn}: ${m.percentage}% (${m.count} out of ${m.denominator})`}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* C. Learning Assessment Analysis */}
        <section aria-labelledby="assessment-heading" className="space-y-4">
          <Card className={matchedAnalysis.verified ? "border-primary/35" : "border-border"}>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle id="assessment-heading" className="text-base flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-primary" />
                  <span>C. Matched Pre-Test / Post-Test Learning Assessment Analysis</span>
                </CardTitle>
                <Badge variant={matchedAnalysis.verified ? "success" : "warning"}>
                  {matchedAnalysis.verified
                    ? `Verified Matched Learners: ${matchedAnalysis.matchedCount}`
                    : "Score Improvement Pending Verification"}
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Inspects stored real learner Pre-Test (Form A) and Post-Test (Form B) assessment pairs using pseudonymous IDs and Hake Normalized Gain: g = (Post - Pre) / (100 - Pre). Strictly excludes synthetic demo records.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!matchedAnalysis.verified ? (
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-5 space-y-3 text-xs">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <div className="text-sm font-semibold text-foreground">
                        Learning Score Improvement Has Not Yet Been Verified From Digital Records
                      </div>
                      <p className="text-muted-foreground leading-relaxed">
                        {matchedAnalysis.limitationNote}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                        <div className="rounded-lg border border-border bg-card p-3">
                          <div className="text-muted-foreground">Owner-Reported Pre+Post Participation</div>
                          <div className="text-lg font-bold font-mono text-amber-500">30 / 40 (75.0%)</div>
                        </div>
                        <div className="rounded-lg border border-border bg-card p-3">
                          <div className="text-muted-foreground">Verified Matched Digital Pairs</div>
                          <div className="text-lg font-bold font-mono text-foreground">0</div>
                        </div>
                        <div className="rounded-lg border border-border bg-card p-3">
                          <div className="text-muted-foreground">Normalized Gain Formula Ready</div>
                          <div className="text-sm font-mono font-semibold text-primary mt-1">(Post - Pre) / (100 - Pre)</div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-2">
                        <Button asChild size="sm" variant="outline">
                          <Link href="/app/tutor">Record Real Pre &amp; Post Check Now</Link>
                        </Button>
                        <Button asChild size="sm" variant="ghost">
                          <Link href="/demo">Inspect Separate Simulation Benchmark</Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/25 p-3">
                      <div className="text-muted-foreground">Matched Learners</div>
                      <div className="text-2xl font-bold font-mono text-foreground">{matchedAnalysis.matchedCount}</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/25 p-3">
                      <div className="text-muted-foreground">Avg Pre-Test</div>
                      <div className="text-2xl font-bold font-mono text-foreground">{matchedAnalysis.avgPrePct}%</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/25 p-3">
                      <div className="text-muted-foreground">Avg Post-Test</div>
                      <div className="text-2xl font-bold font-mono text-primary">{matchedAnalysis.avgPostPct}%</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/25 p-3">
                      <div className="text-muted-foreground">Absolute Change</div>
                      <div className="text-2xl font-bold font-mono text-primary">
                        {matchedAnalysis.absImprovementPts !== null && matchedAnalysis.absImprovementPts >= 0 ? "+" : ""}
                        {matchedAnalysis.absImprovementPts} pp
                      </div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/25 p-3">
                      <div className="text-muted-foreground">Normalized Gain (g)</div>
                      <div className="text-2xl font-bold font-mono text-primary">
                        {matchedAnalysis.avgNormalizedGainG ?? "N/A"}
                      </div>
                    </div>
                  </div>

                  {/* Score Distribution & Trajectories */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                    <div className="rounded-xl border border-border p-4 space-y-2">
                      <div className="font-semibold text-foreground">Score Distribution (Pre vs Post)</div>
                      {matchedAnalysis.distribution.map((b) => (
                        <div key={b.rangeLabel} className="flex items-center justify-between border-b border-border/50 pb-1.5">
                          <span className="font-mono">{b.rangeLabel}</span>
                          <span className="font-mono text-muted-foreground">
                            Pre: <strong className="text-foreground">{b.preCount}</strong> | Post: <strong className="text-primary">{b.postCount}</strong>
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-xl border border-border p-4 space-y-2 max-h-56 overflow-y-auto">
                      <div className="font-semibold text-foreground">Pseudonymous Individual Trajectories</div>
                      {matchedAnalysis.trajectories.map((t) => (
                        <div key={t.pseudonymId} className="flex items-center justify-between border-b border-border/50 pb-1.5 font-mono">
                          <span>{t.pseudonymId} ({t.grade})</span>
                          <span>
                            {t.prePct}% -&gt; {t.postPct}% ({t.improvementPts >= 0 ? "+" : ""}{t.improvementPts}pp | g={t.normalizedGainG ?? "ceiling"})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{matchedAnalysis.limitationNote}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* D. Adaptive Learning Evidence & Live 10-Event Telemetry */}
        <section aria-labelledby="adaptive-heading" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle id="adaptive-heading" className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  <span>D. Adaptive Learning Evidence &amp; Live 10-Event Telemetry (`pilot_events`)</span>
                </CardTitle>
                <Badge variant="success">
                  Live Tracked Events: {telemetryStats.totalEvents} ({telemetryStats.uniqueLearnersCount} pseudonymous IDs)
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Real-time pseudonymous event counters collected from live app workflows (zero PII; deduplicated per session window).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {telemetryError && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-amber-500">
                  {telemetryError}
                </div>
              )}
              {telemetryLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {PILOT_EVENT_TYPES.map((ev) => (
                    <div key={ev} className="h-20 rounded-xl bg-muted/40 animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {PILOT_EVENT_TYPES.map((evType) => (
                    <div key={evType} className="rounded-xl border border-border bg-muted/20 p-3 space-y-1">
                      <div className="font-mono text-[11px] text-primary truncate">{evType}</div>
                      <div className="text-xl font-bold font-mono text-foreground">
                        {telemetryStats.countsByEvent[evType]}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {telemetryStats.uniqueUsersByEvent[evType]} unique learner(s)
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="rounded-xl border border-border bg-muted/15 p-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted-foreground">
                  <Database className="inline h-3.5 w-3.5 text-primary mr-1.5" />
                  Reported Baseline Comparison: <strong className="text-foreground">34/40 (85.0%)</strong> used AI adaptive features &amp; <strong className="text-foreground">27/40 (67.5%)</strong> returned (Owner-Reported).
                </span>
                <span className="font-mono text-foreground">
                  Live Telemetry Returning Rate:{" "}
                  {telemetryStats.returningUsersRatePct !== null
                    ? `${telemetryStats.returningUsersRatePct}%`
                    : "Awaiting longitudinal sessions"}
                </span>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* E. Authentic User Feedback & Approved Testimonials */}
        <section aria-labelledby="feedback-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Approved Public Testimonials */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle id="feedback-heading" className="text-base flex items-center gap-2">
                  <MessageSquareQuote className="h-4 w-4 text-primary" />
                  <span>Approved Pilot Testimonials</span>
                </CardTitle>
                <Badge variant="outline">Perceived Experience Only</Badge>
              </div>
              <CardDescription className="text-xs">
                Unedited learner reflections with explicit publication consent &amp; admin approval. Never converted automatically into score gains.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {publicTestimonials.length === 0 ? (
                <EmptyState
                  icon={<Sparkles className="h-5 w-5" />}
                  title="No Published Testimonials Yet"
                  description="We never publish unverified or fabricated quotes. Submitted feedback remains private until the user grants showcase consent and an administrator approves it in Admin Review."
                />
              ) : (
                publicTestimonials.map((item) => (
                  <div key={item.feedbackId} className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-primary">
                        {item.learnerPseudoId} · {item.gradeBracket}
                      </span>
                      <Badge variant="success" className="text-[10px]">
                        Consented Showcase
                      </Badge>
                    </div>
                    <p className="text-foreground leading-relaxed">&ldquo;{item.writtenFeedback}&rdquo;</p>
                    <div className="text-[11px] text-muted-foreground flex flex-wrap gap-2">
                      <span>Useful: {item.usefulFeature}</span>
                      <span>· Exp: {item.learningExperience}/5</span>
                      <span>· Tutor: {item.aiTutorUsefulness}/5</span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Submit Authentic Pilot Feedback Form */}
          <Card className="lg:col-span-7 border-primary/25">
            <CardHeader>
              <CardTitle className="text-base">Submit Authentic Pilot Feedback</CardTitle>
              <CardDescription className="text-xs">
                Privacy-first survey: records ratings under a pseudonymous hash ID with zero names, emails, or phone numbers stored.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitFeedback} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField id="fb-grade" label="Learner Grade Group">
                    <Select
                      id="fb-grade"
                      value={gradeBracket}
                      onChange={(e) =>
                        setGradeBracket(e.target.value as PilotFeedbackSubmission["gradeBracket"])
                      }
                    >
                      <option value="Class 9-10">Class 9-10 (Secondary)</option>
                      <option value="Class 11-12">Class 11-12 (HSC)</option>
                      <option value="Class 6-8">Class 6-8 (Junior)</option>
                      <option value="Class 1-5">Class 1-5 (Primary)</option>
                      <option value="Other">Other / Self-Paced</option>
                    </Select>
                  </FormField>

                  <FormField id="fb-feature" label="Most Useful Feature">
                    <Select
                      id="fb-feature"
                      value={usefulFeature}
                      onChange={(e) => setUsefulFeature(e.target.value as UsefulFeatureOption)}
                    >
                      {FEATURE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </Select>
                  </FormField>

                  <RatingSelect
                    id="fb-exp"
                    label="Learning Experience (1-5)"
                    value={learningExperience}
                    onChange={setLearningExperience}
                  />
                  <RatingSelect
                    id="fb-ease"
                    label="Ease of Use (1-5)"
                    value={easeOfUse}
                    onChange={setEaseOfUse}
                  />
                  <RatingSelect
                    id="fb-und"
                    label="Perceived Understanding Improvement (1-5)"
                    value={perceivedUnderstanding}
                    onChange={setPerceivedUnderstanding}
                  />
                  <RatingSelect
                    id="fb-tutor"
                    label="AI Tutor Usefulness (1-5)"
                    value={aiTutorUsefulness}
                    onChange={setAiTutorUsefulness}
                  />
                  <RatingSelect
                    id="fb-adapt"
                    label="Adaptive Difficulty Experience (1-5)"
                    value={adaptiveExperience}
                    onChange={setAdaptiveExperience}
                  />
                  <RatingSelect
                    id="fb-return"
                    label="Likelihood of Returning (1-5)"
                    value={likelihoodToReturn}
                    onChange={setLikelihoodToReturn}
                  />
                </div>

                <FormField id="fb-written" label="Your Honest Feedback (Optional, Unedited)">
                  <textarea
                    id="fb-written"
                    rows={3}
                    value={writtenFeedback}
                    onChange={(e) => setWrittenFeedback(e.target.value)}
                    placeholder="What helped you learn or felt confusing? Please do not include your real name or phone number."
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs"
                  />
                </FormField>

                <FormField id="fb-suggest" label="Suggestions for Improvement (Optional)">
                  <textarea
                    id="fb-suggest"
                    rows={2}
                    value={suggestionsForImprovement}
                    onChange={(e) => setSuggestionsForImprovement(e.target.value)}
                    placeholder="Features, subject chapters, or UI fixes you would like added..."
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs"
                  />
                </FormField>

                {/* Privacy & Guardian Consent Controls */}
                <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-2.5">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={privacyNoticeAccepted}
                      onChange={(e) => setPrivacyNoticeAccepted(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span className="text-muted-foreground leading-relaxed">
                      <strong className="text-foreground">Privacy Notice (Required):</strong> No student names, emails, or phone numbers are collected. Written notes pass automated PII redaction.
                    </span>
                  </label>

                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={guardianConsentAccepted}
                      onChange={(e) => setGuardianConsentAccepted(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span className="text-muted-foreground leading-relaxed">
                      <strong className="text-foreground">Guardian / School Consent:</strong> If learner is under 13 or submitting via school pilot, parent/guardian or institutional approval has been obtained.
                    </span>
                  </label>

                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publishConsent}
                      onChange={(e) => setPublishConsent(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span className="text-muted-foreground leading-relaxed">
                      <strong className="text-foreground">Optional Public Showcase Consent:</strong> Allow my anonymized feedback quote (with pseudonymous ID only) to appear publicly after administrator moderation. Leave unchecked to keep completely private.
                    </span>
                  </label>
                </div>

                {feedbackError && (
                  <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-destructive">
                    {feedbackError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    All submissions route to Private Review (`pending_review`).
                  </span>
                  <Button type="submit" disabled={submittingFeedback} className="gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{submittingFeedback ? "Submitting..." : "Submit Authentic Feedback"}</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>
      </div>
    </PublicLayout>
  );
}
