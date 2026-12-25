"use client";

import React from "react";
import { useLanguage } from "@/lib/language-context";
import { TOPIC_GRAPH } from "@/lib/rag-pipeline";
import { LearnerMemory, computeNormalizedGain } from "@/lib/learner-memory";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, BookOpen, Download } from "lucide-react";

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
              <Button size="sm" variant="outline" onClick={handleExportCsv} className="gap-1.5">
                <Download className="h-3.5 w-3.5" />
                <span>{language === "bn" ? "CSV ডাউনলোড" : "Export CSV"}</span>
              </Button>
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
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
