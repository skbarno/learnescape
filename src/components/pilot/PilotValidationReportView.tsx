"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  listApprovedTestimonialsFromFirestore,
  listPilotEventsFromFirestore,
} from "@/lib/firebase-client";
import {
  AggregatedTelemetryStats,
  MatchedAssessmentAnalysis,
  PILOT_EVENT_TYPES,
  PilotFeedbackSubmission,
  REPORTED_USER_COHORT,
  aggregatePilotEvents,
  analyzeMatchedAssessments,
  generatePilotReportCsv,
  getApprovedPublicTestimonials,
  loadLocalPilotEvents,
  loadLocalPilotFeedback,
} from "@/lib/pilot-evidence";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Download,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
} from "lucide-react";

export function PilotValidationReportView() {
  const [telemetryStats, setTelemetryStats] = useState<AggregatedTelemetryStats>(() =>
    aggregatePilotEvents([])
  );
  const [matchedAnalysis, setMatchedAnalysis] = useState<MatchedAssessmentAnalysis>(() =>
    analyzeMatchedAssessments([])
  );
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [publicTestimonials, setPublicTestimonials] = useState<PilotFeedbackSubmission[]>([]);

  useEffect(() => {
    const localEv = loadLocalPilotEvents();
    const localFb = loadLocalPilotFeedback();
    setFeedbackCount(localFb.length);

    Promise.all([
      listPilotEventsFromFirestore(200),
      listApprovedTestimonialsFromFirestore(),
    ]).then(([remoteEv, remoteTestimonials]) => {
      const evMap = new Map(localEv.map((e) => [e.eventId, e]));
      for (const re of remoteEv) {
        if (re?.eventId && !evMap.has(re.eventId)) evMap.set(re.eventId, re);
      }
      setTelemetryStats(aggregatePilotEvents(Array.from(evMap.values())));
      setMatchedAnalysis(analyzeMatchedAssessments());

      const localApproved = getApprovedPublicTestimonials(localFb);
      const tMap = new Map(localApproved.map((t) => [t.feedbackId, t]));
      for (const rt of remoteTestimonials) {
        if (rt?.feedbackId && !tMap.has(rt.feedbackId)) tMap.set(rt.feedbackId, rt);
      }
      setPublicTestimonials(Array.from(tMap.values()));
    });
  }, []);

  const handlePrintPdf = () => {
    if (typeof window !== "undefined") window.print();
  };

  const handleExportCsv = () => {
    const csv = generatePilotReportCsv({
      telemetryStats,
      matchedAnalysis,
      feedbackCount,
      approvedTestimonialsCount: publicTestimonials.length,
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "learnescape-pilot-validation-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      product: "Learnescape",
      projectUrl: "https://learnescape.web.app/",
      reportedCohortBaseline: REPORTED_USER_COHORT,
      liveTelemetryStats: telemetryStats,
      matchedAssessmentAnalysis: matchedAnalysis,
      approvedPublicTestimonialsCount: publicTestimonials.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "learnescape-pilot-validation-report.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PublicLayout>
      <style>{`
        @media print {
          header, footer, nav, .no-print { display: none !important; }
          body { background: #ffffff !important; color: #0f172a !important; }
        }
      `}</style>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <PageHeader
          badge="Formal AIBC 2026 & Institutional Validation Dossier"
          title="Learnescape Pilot Validation Report"
          description="Structured evidence dossier documenting the 40-user founder-reported baseline, live pseudonymous telemetry schema, matched assessment verification rules, and ethical limitations."
          actions={
            <div className="no-print flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <Link href="/pilot-evidence" className="gap-1.5">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Dashboard</span>
                </Link>
              </Button>
              <Button size="sm" variant="outline" onClick={handlePrintPdf} className="gap-1.5">
                <Printer className="h-3.5 w-3.5 text-primary" />
                <span>Print / PDF</span>
              </Button>
              <Button size="sm" variant="outline" onClick={handleExportCsv} className="gap-1.5">
                <FileSpreadsheet className="h-3.5 w-3.5 text-primary" />
                <span>Export CSV</span>
              </Button>
              <Button size="sm" onClick={handleExportJson} className="gap-1.5">
                <Download className="h-3.5 w-3.5" />
                <span>Export JSON</span>
              </Button>
            </div>
          }
        />

        {/* 1. Executive Summary */}
        <Card className="border-primary/25">
          <CardHeader>
            <CardTitle className="text-base">1. Executive Summary</CardTitle>
            <CardDescription className="text-xs">
              Report Date: {REPORTED_USER_COHORT.reportedDate} · Product: Learnescape (https://learnescape.web.app/) · Challenge: AIBC 2026 Challenge 3.1 (AI Teacher)
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2 leading-relaxed">
            <p>
              Across an initial reported cohort of <strong className="text-foreground">40 users</strong>, founder tallying indicates <strong className="text-foreground">92.5% (37/40)</strong> product engagement, <strong className="text-foreground">77.5% (31/40)</strong> completion of at least one lesson, <strong className="text-foreground">75.0% (30/40)</strong> participation in both Pre-Test and Post-Test checks, <strong className="text-foreground">85.0% (34/40)</strong> AI adaptive feature interaction, and <strong className="text-foreground">67.5% (27/40)</strong> returning usage.
            </p>
            <p>
              To uphold strict scientific and AIBC evidentiary integrity, this report separates <strong className="text-amber-500">Owner-Reported Cohort Counts</strong> from <strong className="text-primary">Automated System Telemetry</strong> and <strong className="text-foreground">Verified Item-Level Matched Scores</strong>. Because individual Pre/Post score sheets for that initial batch were not logged digitally inside Firestore, objective score improvement is truthfully disclosed as pending digital verification rather than fabricated.
            </p>
          </CardContent>
        </Card>

        {/* 2 & 3. Pilot Overview & User Engagement Statistics */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">2–3. Pilot Overview &amp; User Engagement Statistics</CardTitle>
              <Badge variant="warning">Owner-Reported Baseline · Denominator = 40</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-3 font-medium">Metric</th>
                    <th className="py-2 pr-3 font-medium">Reported Count</th>
                    <th className="py-2 pr-3 font-medium">Denominator</th>
                    <th className="py-2 pr-3 font-medium">Computed Rate</th>
                    <th className="py-2 font-medium">Verification Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  <tr>
                    <td className="py-2 pr-3 font-medium text-foreground">Total Reported User Base</td>
                    <td className="py-2 pr-3 font-mono">40</td>
                    <td className="py-2 pr-3 font-mono">40</td>
                    <td className="py-2 pr-3 font-mono">100.0%</td>
                    <td className="py-2 text-amber-500">Owner-Reported Cohort Denominator</td>
                  </tr>
                  {REPORTED_USER_COHORT.metrics.map((m) => (
                    <tr key={m.key}>
                      <td className="py-2 pr-3 font-medium text-foreground">{m.labelEn}</td>
                      <td className="py-2 pr-3 font-mono font-semibold">{m.count}</td>
                      <td className="py-2 pr-3 font-mono">{m.denominator}</td>
                      <td className="py-2 pr-3 font-mono font-semibold text-primary">{m.percentage}%</td>
                      <td className="py-2 text-amber-500">Owner-Reported (Pre-Telemetry)</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Clean Visual Summary Bars */}
            <svg viewBox="0 0 640 165" className="w-full h-auto rounded-lg border border-border/70 bg-muted/15 p-3" role="img" aria-label="Owner-Reported Pilot Engagement Funnel Bar Chart">
              {REPORTED_USER_COHORT.metrics.map((m, idx) => {
                const y = 12 + idx * 30;
                const barW = Math.round((m.percentage / 100) * 340);
                return (
                  <g key={m.key}>
                    <text x="8" y={y + 14} fill="#94a3b8" fontSize="11" fontFamily="monospace">
                      {m.key}
                    </text>
                    <rect x="200" y={y + 2} width="340" height="16" rx="4" fill="#1e293b" />
                    <rect x="200" y={y + 2} width={barW} height="16" rx="4" fill="#f59e0b" />
                    <text x="550" y={y + 14} fill="#f8fafc" fontSize="11" fontWeight="bold" fontFamily="monospace">
                      {m.count}/40 ({m.percentage}%)
                    </text>
                  </g>
                );
              })}
            </svg>
          </CardContent>
        </Card>

        {/* 4 & 5. Lesson Completion & Assessment Participation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">4. Lesson Completion Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-muted-foreground leading-relaxed">
              <p>
                <strong className="text-foreground">31 of 40 reported users (77.5%)</strong> completed at least one full learning module or escape station sequence. This represents strong task persistence relative to typical passive reading websites, with live completion going forward tracked via `lesson_started` and `lesson_completed` events in Firestore (`{telemetryStats.countsByEvent.lesson_completed}` live completions logged since instrumentation launch).
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">5. Assessment Participation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-muted-foreground leading-relaxed">
              <p>
                <strong className="text-foreground">30 of 40 reported users (75.0%)</strong> participated in both Pre-Test and Post-Test checks (`pretest_completed`: {telemetryStats.countsByEvent.pretest_completed} live events, `posttest_completed`: {telemetryStats.countsByEvent.posttest_completed} live events). Drop-off between initial engagement (37) and matched post completion (30) highlights 7 partial/attrited runs.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 6. Learning Improvement Analysis */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">6. Learning Improvement Analysis</CardTitle>
              <Badge variant={matchedAnalysis.verified ? "success" : "warning"}>
                {matchedAnalysis.verified ? `Matched N = ${matchedAnalysis.matchedCount}` : "Awaiting Matched Score Scripts"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2 leading-relaxed">
            {!matchedAnalysis.verified ? (
              <p>
                <strong className="text-foreground">Status Disclosure:</strong> {matchedAnalysis.limitationNote} When matched Form A (Pre) and Form B (Post) records accumulate, this section automatically reports Avg Pre %, Avg Post %, absolute percentage-point delta, and Hake Normalized Gain `g = (Post - Pre) / (100 - Pre)` (safely excluding `Pre = 100%` ceiling cases).
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-foreground">
                <div className="rounded-lg border border-border p-3">Matched Learners: <strong className="font-mono">{matchedAnalysis.matchedCount}</strong></div>
                <div className="rounded-lg border border-border p-3">Avg Pre: <strong className="font-mono">{matchedAnalysis.avgPrePct}%</strong></div>
                <div className="rounded-lg border border-border p-3">Avg Post: <strong className="font-mono text-primary">{matchedAnalysis.avgPostPct}%</strong></div>
                <div className="rounded-lg border border-border p-3">Normalized g: <strong className="font-mono text-primary">{matchedAnalysis.avgNormalizedGainG ?? "N/A"}</strong></div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 7 & 8. AI Adaptive Learning Usage & Returning User Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">7. AI Adaptive Learning Usage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-muted-foreground leading-relaxed">
              <p>
                <strong className="text-foreground">34 of 40 reported users (85.0%)</strong> interacted with adaptive learning hints, Bloom progression, or AI tutoring feedback. Live instrumentation counters:
              </p>
              <ul className="font-mono space-y-1 text-[11px] bg-muted/20 p-2.5 rounded-lg border border-border">
                <li>adaptive_hint_triggered: {telemetryStats.countsByEvent.adaptive_hint_triggered}</li>
                <li>adaptive_reteach_triggered: {telemetryStats.countsByEvent.adaptive_reteach_triggered}</li>
                <li>bloom_level_advanced: {telemetryStats.countsByEvent.bloom_level_advanced}</li>
                <li>ai_feedback_received: {telemetryStats.countsByEvent.ai_feedback_received}</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">8. Returning User Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-muted-foreground leading-relaxed">
              <p>
                <strong className="text-foreground">27 of 40 reported users (67.5%)</strong> returned for multiple sessions in the initial cohort. Automated multi-day return detection via `user_returned` events records pseudonymous return visits without cookies tracking personal identity (`live count: {telemetryStats.countsByEvent.user_returned}`).
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 9. User Feedback */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">9. Authentic User Feedback &amp; Perceived Experience</CardTitle>
          </CardHeader>
          <CardContent className="text-xs space-y-3">
            {publicTestimonials.length === 0 ? (
              <EmptyState
                icon={<ShieldCheck className="h-5 w-5" />}
                title="No Admin-Approved Consented Testimonials Stored Yet"
                description="Private feedback submissions stay restricted inside Admin Review (`pilot_feedback`) unless explicit showcase consent (`publishConsent`) is granted. Self-reported satisfaction is never conflated with objective assessment score improvement."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {publicTestimonials.map((fb) => (
                  <div key={fb.feedbackId} className="rounded-lg border border-border bg-muted/20 p-3 space-y-1">
                    <div className="font-mono text-[11px] text-primary">{fb.learnerPseudoId} · {fb.gradeBracket}</div>
                    <p className="text-foreground">&ldquo;{fb.writtenFeedback}&rdquo;</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 10 & 11. Data Collection Methodology & Verification Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">10–11. Data Collection Methodology &amp; Verification Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
            <p>
              <strong className="text-foreground">Automated 10-Event Schema (`pilot_events`):</strong> Captures `{PILOT_EVENT_TYPES.join(", ")}` under salted pseudonymous IDs (`anon_xxxxxx`) with session deduplication, strict Firestore schema validation (no raw client-injected score percentages allowed), and zero PII.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
                <div className="font-semibold text-amber-500">1. Owner-Reported Baseline</div>
                <div>40 total / 37 engaged / 31 lessons / 30 assessments / 34 adaptive / 27 returning. Unverified at item log level.</div>
              </div>
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
                <div className="font-semibold text-primary">2. Live Product Telemetry</div>
                <div>{telemetryStats.totalEvents} deduplicated event(s) across {telemetryStats.uniqueLearnersCount} pseudonymous IDs stored with timestamps.</div>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <div className="font-semibold text-foreground">3. Verified Matched Scores</div>
                <div>{matchedAnalysis.matchedCount} digitally matched real learner Pre/Post record(s) verified.</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 12 & 13. Limitations & Future Validation Plan */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>12–13. Methodological Limitations &amp; Future Institutional Validation Plan</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-muted-foreground leading-relaxed">
            <div className="space-y-1.5">
              <div className="font-semibold text-foreground">Explicit Limitations</div>
              <ul className="list-disc pl-4 space-y-1">
                <li>Initial 40-user tallies lacked per-question Firestore timestamps and cannot establish causal efficacy alone.</li>
                <li>No randomized control group or independent educational institution audit has been completed yet.</li>
                <li>Self-selection and novelty effects apply to voluntary early adopters.</li>
                <li>Admin/demo role controls require Firebase Console OAuth configuration for server-enforced multi-institution production accounts.</li>
              </ul>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-foreground">Next Validation Roadmap (`docs/pilot-validation.md`)</div>
              <ul className="list-disc pl-4 space-y-1">
                <li>Execute 4-week matched Form A (Pre) -&gt; Adaptive 3D Intervention -&gt; Form B (Post) -&gt; Day-14 Retention trial (`N &gt;= 60`) in consented partner classes.</li>
                <li>Compare adaptive 4-quadrant intervention arm vs static quiz control arm on equivalent objectives.</li>
                <li>Collect guardian consent + teacher-graded smartphone Khata scripts to validate multimodal agreement on physical paper.</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
