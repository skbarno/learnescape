"use client";

import React, { useState, useRef } from "react";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { BLOOM_MAP, QUESTION_BANK, TOPIC_GRAPH } from "@/lib/rag-pipeline";
import {
  LearnerMemory,
  loadLearnerMemory,
  saveLearnerMemory,
} from "@/lib/learner-memory";
import { runProfileAndProgressUpdate } from "@/lib/ai-agents";
import { AgentTracePanel } from "@/components/tutor/AgentTracePanel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, UserCheck, RotateCcw, ArrowRight } from "lucide-react";

export function AdaptiveDiagnosticPanel({
  memory,
  onMemoryChange,
}: {
  memory: LearnerMemory;
  onMemoryChange: (next: LearnerMemory) => void;
}) {
  const { language } = useLanguage();
  const { user } = useAuth();

  const diagnosticItems = QUESTION_BANK.filter((q) => q.variant === "diagnostic");
  const [runningDiag, setRunningDiag] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [diagResults, setDiagResults] = useState<{ correct: boolean; latencyMs: number; topicId: string }[]>([]);
  const startRef = useRef<number>(Date.now());

  const currentItem = diagnosticItems[stepIdx];

  const startDiagnostic = () => {
    setRunningDiag(true);
    setStepIdx(0);
    setPicked(null);
    setDiagResults([]);
    startRef.current = Date.now();
  };

  const submitProbe = () => {
    if (picked === null || !currentItem) return;
    const latencyMs = Math.max(400, Date.now() - startRef.current);
    const correct = picked === currentItem.correctIndex;

    const { updatedMemory } = runProfileAndProgressUpdate({
      memory,
      topicId: currentItem.topicId,
      questionId: currentItem.id,
      bloomAttempted: currentItem.bloomLevel,
      correct,
      latencyMs,
      whyThisQuestion: `Diagnostic probe across ${currentItem.topicId}`,
    });

    const nextResults = [...diagResults, { correct, latencyMs, topicId: currentItem.topicId }];
    setDiagResults(nextResults);

    if (stepIdx + 1 >= diagnosticItems.length) {
      const finalized: LearnerMemory = {
        ...updatedMemory,
        grade: user?.academicLevel || updatedMemory.grade,
        language,
        diagnosticCompleted: true,
      };
      saveLearnerMemory(finalized);
      onMemoryChange(finalized);
      setRunningDiag(false);
    } else {
      saveLearnerMemory(updatedMemory);
      onMemoryChange(updatedMemory);
      setStepIdx((i) => i + 1);
      setPicked(null);
      startRef.current = Date.now();
    }
  };

  // Compute plain-language learner profile summary metrics
  const topicList = TOPIC_GRAPH.map((t) => ({
    meta: t,
    state: memory.topicStates[t.topicId],
  }));

  const totalAttempts = memory.episodicHistory.length;
  const correctAttempts = memory.episodicHistory.filter((e) => e.correct).length;
  const overallAccPct =
    totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : null;
  const avgLatencySec =
    totalAttempts > 0
      ? (
          memory.episodicHistory.reduce((s, e) => s + e.latencyMs, 0) /
          totalAttempts /
          1000
        ).toFixed(1)
      : null;

  const allMisconceptions = Array.from(
    new Set(
      Object.values(memory.topicStates).flatMap((t) => t.misconceptionTags)
    )
  );

  // Recent accuracy trend comparing older half vs latest half
  const half = Math.floor(totalAttempts / 2);
  let trendLabel = language === "bn" ? "পর্যাপ্ত তথ্য নেই" : "Needs more attempts";
  if (totalAttempts >= 4) {
    const recentSlice = memory.episodicHistory.slice(0, half);
    const olderSlice = memory.episodicHistory.slice(half);
    const recentRate = recentSlice.filter((e) => e.correct).length / recentSlice.length;
    const olderRate = olderSlice.filter((e) => e.correct).length / olderSlice.length;
    if (recentRate > olderRate + 0.05) {
      trendLabel = language === "bn" ? "উন্নতিশীল" : "Improving";
    } else if (recentRate + 0.05 < olderRate) {
      trendLabel = language === "bn" ? "মনোযোগ প্রয়োজন" : "Dipping (needs scaffold)";
    } else {
      trendLabel = language === "bn" ? "স্থিতিশীল" : "Steady";
    }
  }

  return (
    <div className="space-y-6">
      {/* Diagnostic Runner OR Start Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={memory.isSynthetic ? "warning" : "success"}>
                {memory.isSynthetic ? "Synthetic demo data" : "Live Learner Profile"}
              </Badge>
              <Badge variant="outline">
                {memory.diagnosticCompleted
                  ? language === "bn"
                    ? "ডায়াগনস্টিক সম্পন্ন"
                    : "Diagnostic Complete"
                  : language === "bn"
                  ? "ডায়াগনস্টিক বাকি"
                  : "Diagnostic Pending"}
              </Badge>
            </div>
            <CardTitle className="text-base">
              {language === "bn"
                ? "সংক্ষিপ্ত অ্যাডাপ্টিভ ডায়াগনস্টিক ও প্রোফাইলার"
                : "Short Adaptive Diagnostic & Learner Profile"}
            </CardTitle>
            <CardDescription className="text-xs">
              {language === "bn"
                ? "৪টি প্রশ্নের মাধ্যমে প্রতিটি বিষয়ে আপনার প্রাথমিক ব্লুম স্তর ও দুর্বলতা নির্ণয় করুন।"
                : "Measures baseline per-topic mastery, Bloom tier, latency, and misconception tags in under 60 seconds."}
            </CardDescription>
          </div>
          {!runningDiag && (
            <Button size="sm" onClick={startDiagnostic} className="gap-1.5 shrink-0">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>
                {memory.diagnosticCompleted
                  ? language === "bn"
                    ? "পুনরায় ডায়াগনস্টিক দিন"
                    : "Re-run Diagnostic (4 Qs)"
                  : language === "bn"
                  ? "ডায়াগনস্টিক শুরু করুন"
                  : "Start 4-Question Diagnostic"}
              </span>
            </Button>
          )}
        </CardHeader>

        {runningDiag && currentItem && (
          <CardContent className="border-t border-border pt-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Probe {stepIdx + 1} of {diagnosticItems.length} &middot;{" "}
                {BLOOM_MAP[currentItem.bloomLevel].name}
              </span>
              <span className="font-mono">{currentItem.topicId}</span>
            </div>
            <Progress value={((stepIdx + 1) / diagnosticItems.length) * 100} className="h-2" />

            <div className="text-sm font-medium text-foreground">
              {language === "bn" ? currentItem.promptBn : currentItem.promptEn}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(language === "bn" ? currentItem.optionsBn : currentItem.options).map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPicked(idx)}
                  className={`p-3 rounded-lg border text-left text-xs transition-colors ${
                    picked === idx
                      ? "border-primary bg-primary/10 font-medium text-foreground"
                      : "border-border bg-card hover:bg-muted/50 text-foreground"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <Button size="sm" disabled={picked === null} onClick={submitProbe} className="gap-1.5">
                <span>{language === "bn" ? "জমা দিন" : "Submit Probe"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Plain-Language Learner Profile Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-primary" />
            <span>
              {language === "bn"
                ? "শিক্ষার্থী প্রোফাইল সারসংক্ষেপ (সহজ পাঠযোগ্য)"
                : "Plain-Language Profile (For Learner & Teacher)"}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="text-muted-foreground">Grade / Language</div>
              <div className="font-semibold text-foreground mt-0.5">
                {memory.grade} &middot; {memory.language.toUpperCase()}
              </div>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="text-muted-foreground">Avg Response Latency</div>
              <div className="font-mono font-semibold text-foreground mt-0.5">
                {avgLatencySec ? `${avgLatencySec}s` : "Not measured yet"}
              </div>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="text-muted-foreground">Accuracy &amp; Trend</div>
              <div className="font-semibold text-foreground mt-0.5">
                {overallAccPct !== null ? `${overallAccPct}%` : "--"} &middot; {trendLabel}
              </div>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="text-muted-foreground">Misconception Flags</div>
              <div className="font-semibold text-foreground mt-0.5">
                {allMisconceptions.length > 0 ? allMisconceptions.join(", ") : "None detected yet"}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {topicList.map(({ meta, state }) => (
              <div key={meta.topicId} className="rounded-xl border border-border bg-card p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {meta.subject}
                  </Badge>
                  <span className="font-mono font-semibold text-primary">
                    Bloom L{state?.bloomLevel || 2} ({BLOOM_MAP[state?.bloomLevel || 2].name})
                  </span>
                </div>
                <div className="font-semibold text-foreground">
                  {language === "bn" ? meta.titleBn : meta.titleEn}
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Mastery: {state?.masteryPct ?? 40}%</span>
                  <span>Attempts: {state?.attempts ?? 0}</span>
                </div>
                <Progress value={state?.masteryPct ?? 40} className="h-1.5" />
                {state?.misconceptionTags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {state.misconceptionTags.map((tag) => (
                      <Badge key={tag} variant="warning" className="text-[10px] font-mono">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {memory.lastTrace?.length > 0 && <AgentTracePanel traces={memory.lastTrace} />}
    </div>
  );
}
