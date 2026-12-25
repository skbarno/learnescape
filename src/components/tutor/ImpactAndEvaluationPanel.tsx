"use client";

import React from "react";
import { useLanguage } from "@/lib/language-context";
import { TOPIC_GRAPH } from "@/lib/rag-pipeline";
import {
  LearnerMemory,
  computeNormalizedGain,
  loadRealPilotCohortRecords,
  summarizePilotCohort,
} from "@/lib/learner-memory";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, BookOpen, Download, Clock, ShieldCheck } from "lucide-react";

export function ImpactAndEvaluationPanel({
  memory,
}: {
  memory: LearnerMemory;
  onMemoryChange?: (next: LearnerMemory) => void;
}) {
  const { language } = useLanguage();

  const measuredTopics = TOPIC_GRAPH.map((t) => ({
    topic: t,
    state: memory.topicStates[t.topicId],
  })).filter((x) => x.state.preScorePct !== null || x.state.postScorePct !== null);

  const cohortRows = loadRealPilotCohortRecords();
  const cohortSummary = summarizePilotCohort(cohortRows, memory.cohortCode);

  const handleExportAuditJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      dataType: memory.isSynthetic ? "synthetic_demo" : "real_learner_audit",
      pseudonym: `anon_${memory.handle.slice(0, 4)}_${memory.learnerId.slice(-4)}`,
      cohortCode: memory.cohortCode,
      scoringMethodology: "Hake Normalized Gain g = (post - pre) / (100 - pre)",
      topicStates: measuredTopics.map(({ topic, state }) => ({
        topicId: topic.topicId,
        preScorePct: state.preScorePct,
        postScorePct: state.postScorePct,
        retentionScorePct: state.retentionScorePct ?? null,
        retentionTestedAt: state.retentionTestedAt ? new Date(state.retentionTestedAt).toISOString() : null,
        normalizedGainG: computeNormalizedGain(state.preScorePct, state.postScorePct),
        misconceptionTags: state.misconceptionTags,
      })),
      episodicAssessmentAudit: memory.episodicHistory.slice(0, 30).map((e) => ({
        ...e,
        timestampIso: new Date(e.timestamp).toISOString(),
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `learnescape-audit-trail-${memory.handle}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const header = [
      "handle",
      "grade",
      "data_type",
      "topic_id",
      "topic_title",
      "pre_score_pct",
      "post_score_pct",
      "absolute_gain_pct",
      "normalized_gain_g",
      "time_on_task_sec",
      "hints_used",
    ].join(",");

    const rows = measuredTopics.map(({ topic, state }) => {
      const absGain =
        state.preScorePct !== null && state.postScorePct !== null
          ? state.postScorePct - state.preScorePct
          : "";
      const normGain = computeNormalizedGain(state.preScorePct, state.postScorePct);
      return [
        memory.handle,
        `"${memory.grade}"`,
        memory.isSynthetic ? "synthetic_demo" : "real_learner",
        topic.topicId,
        `"${topic.titleEn}"`,
        state.preScorePct ?? "",
        state.postScorePct ?? "",
        absGain,
        normGain ?? "",
        state.timeOnTaskSec,
        state.hintsUsed,
      ].join(",");
    });

    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `learnescape-improvement-${memory.handle}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <div>
              {memory.isSynthetic && <Badge variant="warning">Synthetic demo data</Badge>}
            </div>
            {measuredTopics.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={handleExportCsv} className="gap-1.5">
                  <Download className="h-3.5 w-3.5" />
                  <span>{language === "bn" ? "CSV ডাউনলোড" : "Export CSV"}</span>
                </Button>
                <Button size="sm" variant="outline" onClick={handleExportAuditJson} className="gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  <span>{language === "bn" ? "অডিট JSON" : "Audit JSON"}</span>
                </Button>
              </div>
            )}
          </div>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span>{language === "bn" ? "তোমার শেখার উন্নতি" : "Your Real Score Improvement"}</span>
          </CardTitle>
          <CardDescription className="text-xs">
            {language === "bn"
              ? "অধ্যায় শুরু ও শেষের অনুশীলনের ওপর ভিত্তি করে তোমার উন্নতি দেখানো হয়েছে।"
              : "Measured directly from your warm-up and final chapter check scores."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {measuredTopics.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title={language === "bn" ? "এখনও পর্যাপ্ত তথ্য নেই" : "Not enough data yet"}
              description={
                language === "bn"
                  ? "বই থেকে পড়া ট্যাবে শুরুর ও শেষ যাচাই শেষ করলে এখানে তোমার উন্নতি দেখা যাবে।"
                  : "Complete both the warm-up and final check inside Book Practice to view your real improvement."
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {measuredTopics.map(({ topic, state }) => {
                const improvedPct =
                  state.preScorePct !== null && state.postScorePct !== null
                    ? state.postScorePct - state.preScorePct
                    : null;
                return (
                  <div
                    key={topic.topicId}
                    className="rounded-xl border border-border bg-muted/30 p-3.5 text-xs space-y-1.5"
                  >
                    <div className="font-semibold text-foreground">
                      {language === "bn" ? topic.titleBn : topic.titleEn}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {language === "bn" ? "আগে / পরে:" : "Before / After:"}
                      </span>
                      <span className="font-mono font-semibold">
                        {state.preScorePct ?? "--"}% -&gt; {state.postScorePct ?? "--"}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {language === "bn" ? "তোমার উন্নতি:" : "You Improved:"}
                      </span>
                      <span className="font-mono font-semibold text-primary">
                        {improvedPct !== null
                          ? `${improvedPct >= 0 ? "+" : ""}${improvedPct}%`
                          : language === "bn"
                          ? "শেষ যাচাই বাকি"
                          : "Pending final check"}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-muted-foreground">
                      <span>
                        {language === "bn" ? `সময়: ${state.timeOnTaskSec}সে.` : `Time: ${state.timeOnTaskSec}s`}
                      </span>
                      <span>
                        {language === "bn" ? `ক্লু: ${state.hintsUsed}` : `Hints: ${state.hintsUsed}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-muted-foreground border-t border-border/50 pt-1">
                      <span>{language === "bn" ? "রিটেনশন:" : "Retention:"}</span>
                      <span className="font-mono">
                        {state.retentionScorePct !== null && state.retentionScorePct !== undefined
                          ? `${state.retentionScorePct}%`
                          : language === "bn"
                          ? "বিলম্বিত যাচাই বাকি"
                          : "Delayed check pending"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Auditable Assessment Log & Real Pilot Cohort Separation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <span>{language === "bn" ? "প্রশ্নভিত্তিক অডিট লগ" : "Traceable Assessment Log"}</span>
            </CardTitle>
            <CardDescription className="text-xs">
              {language === "bn"
                ? "প্রতিটি উত্তরের সময়, ব্লুম স্তর এবং অভিযোজন সিদ্ধান্ত।"
                : "Timestamped question log recording Bloom tier, latency, and policy outcome."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5 text-xs max-h-48 overflow-y-auto">
            {memory.episodicHistory.length === 0 ? (
              <p className="text-muted-foreground">
                {language === "bn" ? "কোনো অনুশীলন রেকর্ড এখনও নেই।" : "No recorded question attempts yet."}
              </p>
            ) : (
              memory.episodicHistory.slice(0, 8).map((ev) => (
                <div key={ev.id} className="rounded-lg border border-border/70 bg-muted/20 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-semibold text-foreground">{ev.questionId}</span>{" "}
                    <span className="text-muted-foreground">(L{ev.bloomLevel} · {(ev.latencyMs / 1000).toFixed(1)}s)</span>
                  </div>
                  <Badge variant={ev.correct ? "success" : "warning"}>
                    {ev.correct ? "Correct" : ev.quadrant}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center justify-between gap-2">
              <span>{language === "bn" ? "বাস্তব কোহর্ট ও অ্যাট্রিশন হিসাব" : "Real Pilot Cohort & Attrition Tracker"}</span>
              <Badge variant="outline" className="font-mono text-[10px]">
                Real N = {cohortSummary.totalEnrolled}
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              {language === "bn"
                ? "সিমুলেশন থেকে সম্পূর্ণ আলাদা; কেবল প্রকৃত অংশগ্রহণকারীদের ডেটা।"
                : "Isolated strictly from synthetic benchmarks (ETHICAL_PILOT_PROTOCOL.md)."}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded-lg border border-border bg-muted/20 p-2.5">
              <div className="text-muted-foreground">Completed</div>
              <div className="font-mono font-bold text-foreground">{cohortSummary.completedPrePostCount}</div>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-2.5">
              <div className="text-muted-foreground">Attrition</div>
              <div className="font-mono font-bold text-amber-400">{cohortSummary.attritionRatePct}%</div>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-2.5">
              <div className="text-muted-foreground">Median/Avg g</div>
              <div className="font-mono font-bold text-primary">{cohortSummary.avgNormalizedGainG ?? "--"}</div>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-2.5">
              <div className="text-muted-foreground">Teacher Sign-off</div>
              <div className="font-mono font-bold text-foreground">{cohortSummary.teacherVerifiedCount}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
