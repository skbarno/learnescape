"use client";

import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import {
  BLOOM_LEVELS,
  RAG_CURRICULUM_BANK,
  CurriculumRagChunk,
} from "@/lib/rag-knowledge-base";
import {
  TutorProgressSnapshot,
  loadTutorTelemetry,
  saveTutorTelemetry,
  resetTutorTelemetry,
  computeNextBloomLevel,
  computeUciRiskProfile,
  retrieveAdaptiveRagChunk,
  fetchLiveArxivPapers,
  ArxivPaper,
} from "@/lib/ai-teacher-engine";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Clock,
  BookOpen,
  TrendingUp,
  CheckCircle2,
  XCircle,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
  Coins,
} from "lucide-react";

interface Props {
  onTelemetryChange?: (snapshot: TutorProgressSnapshot) => void;
}

export const BloomAdaptiveTutor: React.FC<Props> = ({ onTelemetryChange }) => {
  const { language } = useLanguage();
  const { addReward } = useAuth();

  const [telemetry, setTelemetry] = useState<TutorProgressSnapshot>(loadTutorTelemetry());
  const [mode, setMode] = useState<"adaptive" | "pretest" | "posttest">("adaptive");
  const [currentChunk, setCurrentChunk] = useState<CurriculumRagChunk>(() =>
    retrieveAdaptiveRagChunk(2)
  );
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    latencyMs: number;
    adaptationReason: string;
  } | null>(null);

  // Pre / Post benchmark tracking (3 fixed diagnostic questions)
  const [benchStep, setBenchStep] = useState<number>(0);
  const [benchCorrect, setBenchCorrect] = useState<number>(0);
  const benchmarkChunks = [
    RAG_CURRICULUM_BANK[0],
    RAG_CURRICULUM_BANK[1],
    RAG_CURRICULUM_BANK[2],
  ];

  // Live ArXiv research enrichment for current topic
  const [arxivPapers, setArxivPapers] = useState<ArxivPaper[]>([]);
  const [arxivLive, setArxivLive] = useState<boolean>(false);

  const questionStartRef = useRef<number>(Date.now());

  useEffect(() => {
    const loaded = loadTutorTelemetry();
    setTelemetry(loaded);
    setCurrentChunk(retrieveAdaptiveRagChunk(loaded.currentBloomLevel));
    questionStartRef.current = Date.now();
  }, []);

  useEffect(() => {
    let active = true;
    fetchLiveArxivPapers(currentChunk.topic, 2).then((res) => {
      if (!active) return;
      setArxivPapers(res.papers);
      setArxivLive(res.isLive);
    });
    return () => {
      active = false;
    };
  }, [currentChunk.topic]);

  const updateSnapshot = (next: TutorProgressSnapshot) => {
    setTelemetry(next);
    saveTutorTelemetry(next);
    onTelemetryChange?.(next);
  };

  const activeChunk =
    mode === "adaptive" ? currentChunk : benchmarkChunks[benchStep] || benchmarkChunks[0];

  const handleSubmitAnswer = () => {
    if (selectedIdx === null || feedback) return;
    const latencyMs = Math.max(400, Date.now() - questionStartRef.current);
    const isCorrect = selectedIdx === activeChunk.question.correctIndex;

    if (mode === "pretest" || mode === "posttest") {
      const updatedCorrect = benchCorrect + (isCorrect ? 1 : 0);
      setBenchCorrect(updatedCorrect);

      if (benchStep < benchmarkChunks.length - 1) {
        setFeedback({
          correct: isCorrect,
          latencyMs,
          adaptationReason: `Recorded item ${benchStep + 1} of ${benchmarkChunks.length}. Click Next to continue benchmark.`,
        });
      } else {
        const finalPct = Math.round((updatedCorrect / benchmarkChunks.length) * 100);
        const nextSnap: TutorProgressSnapshot = {
          ...telemetry,
          preScorePct: mode === "pretest" ? finalPct : telemetry.preScorePct,
          postScorePct: mode === "posttest" ? finalPct : telemetry.postScorePct,
        };
        updateSnapshot(nextSnap);
        if (mode === "posttest") {
          addReward(120, 80);
        }
        setFeedback({
          correct: isCorrect,
          latencyMs,
          adaptationReason: `${
            mode === "pretest" ? "Baseline Pre-Test" : "Post-Tutor Assessment"
          } complete: measured score ${finalPct}% (${updatedCorrect}/${benchmarkChunks.length}).`,
        });
      }
      return;
    }

    // Adaptive Bloom Mode
    const { nextLevel, reason } = computeNextBloomLevel(
      telemetry.currentBloomLevel,
      isCorrect,
      latencyMs
    );

    const newTotal = telemetry.totalAttempts + 1;
    const newCorrect = telemetry.correctAttempts + (isCorrect ? 1 : 0);
    const newAvgLatency = Math.round(
      (telemetry.avgLatencyMs * telemetry.totalAttempts + latencyMs) / newTotal
    );

    const nextSnap: TutorProgressSnapshot = {
      ...telemetry,
      totalAttempts: newTotal,
      correctAttempts: newCorrect,
      avgLatencyMs: newAvgLatency,
      currentBloomLevel: nextLevel,
      history: [
        ...telemetry.history.slice(-14),
        {
          chunkId: activeChunk.id,
          bloomLevel: activeChunk.bloomLevel,
          correct: isCorrect,
          latencyMs,
          timestamp: Date.now(),
        },
      ],
    };

    updateSnapshot(nextSnap);
    if (isCorrect) {
      addReward(40, 25);
    }

    setFeedback({
      correct: isCorrect,
      latencyMs,
      adaptationReason: reason,
    });
  };

  const handleNextQuestion = () => {
    setSelectedIdx(null);
    setFeedback(null);
    questionStartRef.current = Date.now();

    if (mode === "pretest" || mode === "posttest") {
      if (benchStep < benchmarkChunks.length - 1) {
        setBenchStep((s) => s + 1);
      } else {
        setMode("adaptive");
        setBenchStep(0);
        setBenchCorrect(0);
      }
      return;
    }

    setCurrentChunk(retrieveAdaptiveRagChunk(telemetry.currentBloomLevel, currentChunk.id));
  };

  const startDiagnostic = (targetMode: "pretest" | "posttest") => {
    setMode(targetMode);
    setBenchStep(0);
    setBenchCorrect(0);
    setSelectedIdx(null);
    setFeedback(null);
    questionStartRef.current = Date.now();
  };

  const uciRisk = computeUciRiskProfile(telemetry);
  const measuredDelta =
    telemetry.preScorePct !== null && telemetry.postScorePct !== null
      ? telemetry.postScorePct - telemetry.preScorePct
      : null;

  return (
    <div className="space-y-6">
      {/* Top Row: Measurable Score Improvement + UCI Risk Profiling */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Specific Ask: Measurable Score Improvement */}
        <Card className="lg:col-span-7">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span>Measured Score Improvement Tracker</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Compare your real measured Baseline Pre-Test vs Post-Tutor Assessment.
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => updateSnapshot(resetTutorTelemetry())}
              title="Reset measured session telemetry"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-lg border border-border bg-secondary/30">
                <div className="text-[11px] text-muted-foreground">Pre-Test (Measured)</div>
                <div className="text-xl font-bold font-mono text-foreground mt-0.5">
                  {telemetry.preScorePct !== null ? `${telemetry.preScorePct}%` : "Not taken"}
                </div>
              </div>
              <div className="p-3 rounded-lg border border-border bg-secondary/30">
                <div className="text-[11px] text-muted-foreground">Post-Test (Measured)</div>
                <div className="text-xl font-bold font-mono text-foreground mt-0.5">
                  {telemetry.postScorePct !== null ? `${telemetry.postScorePct}%` : "Not taken"}
                </div>
              </div>
              <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10">
                <div className="text-[11px] text-muted-foreground">Score Delta</div>
                <div className="text-xl font-bold font-mono text-emerald-500 mt-0.5">
                  {measuredDelta !== null
                    ? `${measuredDelta >= 0 ? "+" : ""}${measuredDelta}%`
                    : "--"}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={mode === "pretest" ? "default" : "outline"}
                onClick={() => startDiagnostic("pretest")}
              >
                1. Take Baseline Pre-Test (3 Qs)
              </Button>
              <Button
                size="sm"
                variant={mode === "adaptive" ? "default" : "outline"}
                onClick={() => {
                  setMode("adaptive");
                  setSelectedIdx(null);
                  setFeedback(null);
                  questionStartRef.current = Date.now();
                }}
              >
                2. Practice Adaptive Bloom RAG
              </Button>
              <Button
                size="sm"
                variant={mode === "posttest" ? "default" : "outline"}
                onClick={() => startDiagnostic("posttest")}
              >
                3. Take Post-Test (+80 Coins)
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* UCI ML Student Performance Profiling Model */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Learner Risk Profile</CardTitle>
              <Badge
                variant={
                  uciRisk.riskTier === "Elevated"
                    ? "warning"
                    : uciRisk.riskTier === "Moderate"
                    ? "secondary"
                    : "success"
                }
              >
                {uciRisk.riskTier} Risk ({uciRisk.riskScorePct}%)
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Weighted model derived from UCI ML Student Performance features + live response latency.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className="text-muted-foreground block">Study Time (1-4)</span>
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={telemetry.studyTimeHoursPerWeek}
                  onChange={(e) =>
                    updateSnapshot({
                      ...telemetry,
                      studyTimeHoursPerWeek: Math.max(1, Math.min(4, Number(e.target.value) || 1)),
                    })
                  }
                  className="w-full h-8 px-2 rounded-md border border-input bg-background font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="text-muted-foreground block">Prior Failures</span>
                <input
                  type="number"
                  min={0}
                  max={4}
                  value={telemetry.pastFailures}
                  onChange={(e) =>
                    updateSnapshot({
                      ...telemetry,
                      pastFailures: Math.max(0, Math.min(4, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full h-8 px-2 rounded-md border border-input bg-background font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="text-muted-foreground block">Avg Latency</span>
                <div className="h-8 px-2 rounded-md border border-border bg-secondary/40 flex items-center font-mono">
                  {telemetry.avgLatencyMs > 0
                    ? `${(telemetry.avgLatencyMs / 1000).toFixed(1)}s`
                    : "--"}
                </div>
              </label>
            </div>

            <div className="space-y-1 pt-1">
              {uciRisk.factors.map((f, i) => (
                <div key={i} className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                  <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Question & RAG Grounding Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="default">
                  Bloom Level {activeChunk.bloomLevel}: {activeChunk.bloomName}
                </Badge>
                <Badge variant="outline">{activeChunk.source}</Badge>
              </div>
              <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {mode === "adaptive"
                  ? "Latency-tracked"
                  : `${mode.toUpperCase()} ${benchStep + 1}/${benchmarkChunks.length}`}
              </span>
            </div>
            <CardTitle className="text-lg pt-2">{activeChunk.topic}</CardTitle>
            <CardDescription className="text-xs">
              Khan Skill Node: <span className="font-mono">{activeChunk.khanSkillId}</span>
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 space-y-5">
            <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
              {language === "bn" ? activeChunk.question.promptBn : activeChunk.question.promptEn}
            </p>

            <div className="space-y-2.5">
              {activeChunk.question.options.map((opt, idx) => {
                const isSel = selectedIdx === idx;
                const isTarget = idx === activeChunk.question.correctIndex;
                let borderClass = "border-border hover:bg-secondary/50";
                if (feedback) {
                  if (isTarget) borderClass = "border-emerald-500 bg-emerald-500/10";
                  else if (isSel) borderClass = "border-red-500 bg-red-500/10";
                } else if (isSel) {
                  borderClass = "border-primary bg-secondary";
                }

                return (
                  <button
                    key={idx}
                    disabled={Boolean(feedback)}
                    onClick={() => setSelectedIdx(idx)}
                    className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors flex items-center justify-between ${borderClass}`}
                  >
                    <span>{opt}</span>
                    {feedback && isTarget && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    )}
                    {feedback && isSel && !isTarget && (
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div className="p-4 rounded-lg border border-border bg-secondary/40 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className={feedback.correct ? "text-emerald-500" : "text-amber-500"}>
                    {feedback.correct ? "Correct (+25 Gold Coins)" : "Needs Review"}
                  </span>
                  <span className="font-mono text-muted-foreground flex items-center gap-1">
                    {feedback.correct && <Coins className="w-3.5 h-3.5 text-amber-500" />}
                    {(feedback.latencyMs / 1000).toFixed(2)}s latency
                  </span>
                </div>
                <p className="text-xs text-foreground leading-relaxed">
                  {language === "bn"
                    ? activeChunk.question.explanationBn
                    : activeChunk.question.explanationEn}
                </p>
                <Separator />
                <p className="text-xs text-muted-foreground font-mono">
                  Scheduler: {feedback.adaptationReason}
                </p>
              </div>
            )}
          </CardContent>

          <CardFooter className="border-t border-border p-5 flex justify-end gap-2">
            {!feedback ? (
              <Button disabled={selectedIdx === null} onClick={handleSubmitAnswer}>
                Check Answer
              </Button>
            ) : (
              <Button onClick={handleNextQuestion} className="gap-1.5">
                <span>Next Adaptive Item</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </CardFooter>
        </Card>

        {/* Right Side: Curriculum RAG Context & Live ArXiv Research */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-500" />
                  <span>Grounded Curriculum Passage (RAG)</span>
                </CardTitle>
                <Badge variant="outline">{activeChunk.source}</Badge>
              </div>
              <CardDescription className="text-xs">
                {activeChunk.referenceTitle}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-foreground leading-relaxed p-3 rounded-lg bg-secondary/40 border border-border">
                {language === "bn"
                  ? activeChunk.conceptSummaryBn
                  : activeChunk.conceptSummaryEn}
              </p>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Current Bloom Mastery Tier</span>
                  <span className="font-mono font-semibold">
                    Level {telemetry.currentBloomLevel} / 6 ({BLOOM_LEVELS[telemetry.currentBloomLevel].name})
                  </span>
                </div>
                <Progress value={(telemetry.currentBloomLevel / 6) * 100} />
              </div>

              <a
                href={activeChunk.referenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                <span>Inspect source textbook reference</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">ArXiv Scientific Context</CardTitle>
                <Badge variant={arxivLive ? "success" : "secondary"}>
                  {arxivLive ? "Live ArXiv API" : "Cached Reference"}
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Recent papers queried via export.arxiv.org for &quot;{activeChunk.topic}&quot;
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {arxivPapers.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-lg border border-border bg-secondary/20 space-y-1"
                >
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-foreground hover:underline flex items-start justify-between gap-2"
                  >
                    <span>{p.title}</span>
                    <ExternalLink className="w-3 h-3 shrink-0 mt-0.5 text-muted-foreground" />
                  </a>
                  <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                    {p.summary}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
