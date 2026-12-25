"use client";

import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import {
  BLOOM_MAP,
  CurriculumChunk,
  CurriculumQuestionItem,
  QUESTION_BANK,
  TOPIC_GRAPH,
  getFullCurriculumIndex,
  ingestCustomDocument,
  retrieveFromFullBookIndex,
  buildSparseEmbedding,
} from "@/lib/rag-pipeline";
import {
  LearnerMemory,
  computeNormalizedGain,
  loadLearnerMemory,
  saveLearnerMemory,
} from "@/lib/learner-memory";
import { recordPilotEvent } from "@/lib/pilot-evidence";
import {
  runGuardrailAgent,
  runProfileAndProgressUpdate,
  runQuestionGeneratorAgent,
  runRetrieverAgent,
} from "@/lib/ai-agents";
import {
  checkBackendHealth,
  queryWorkerRagIndex,
  requestServerTutorSynthesis,
} from "@/lib/server-client";
import {
  loadTutorTelemetry,
  saveTutorTelemetry,
  TutorProgressSnapshot,
} from "@/lib/ai-teacher-engine";
import { MathText } from "@/components/shared/MathText";
import { formatFriendlyError } from "@/lib/safe-render";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  BookOpen,
  Clock,
  CheckCircle2,
  XCircle,
  ExternalLink,
  HelpCircle,
  Search,
  AlertTriangle,
  ArrowRight,
  Upload,
  Lightbulb,
} from "lucide-react";

interface Props {
  memory?: LearnerMemory;
  onMemoryChange?: (next: LearnerMemory) => void;
  onTelemetryChange?: (snapshot: TutorProgressSnapshot) => void;
}

export const BloomAdaptiveTutor: React.FC<Props> = ({
  memory: externalMemory,
  onMemoryChange,
  onTelemetryChange,
}) => {
  const { language } = useLanguage();
  const { addReward } = useAuth();

  const [internalMemory, setInternalMemory] = useState<LearnerMemory>(() =>
    loadLearnerMemory(false)
  );
  const memory = externalMemory || internalMemory;

  const syncMemory = (next: LearnerMemory) => {
    setInternalMemory(next);
    saveLearnerMemory(next);
    onMemoryChange?.(next);
  };

  const [selectedTopicId, setSelectedTopicId] = useState<string>(TOPIC_GRAPH[0].topicId);
  const [mode, setMode] = useState<"adaptive" | "pretest" | "posttest">("adaptive");
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [showWhy, setShowWhy] = useState(true);
  const [lastAdaptationNote, setLastAdaptationNote] = useState<string>("");

  const [turnResult, setTurnResult] = useState<{
    correct: boolean;
    latencyMs: number;
    quadrant: string;
    reason: string;
    reteachChunk: CurriculumChunk | null;
  } | null>(null);

  // Equivalent Pre vs Post state
  const preQuestions = QUESTION_BANK.filter((q) => q.variant === "pre");
  const postQuestions = QUESTION_BANK.filter((q) => q.variant === "post");
  const [benchStep, setBenchStep] = useState(0);
  const [benchCorrect, setBenchCorrect] = useState(0);

  // RAG Q&A state
  const [ragQuery, setRagQuery] = useState("");
  const [ragOutput, setRagOutput] = useState<{
    grounded: boolean;
    statusMessage: string;
    citations: CurriculumChunk[];
    serverAnswer?: string;
    serverNotice?: string;
  } | null>(null);
  const [ragLoading, setRagLoading] = useState(false);
  const [backendBanner, setBackendBanner] = useState<string>("");

  // Custom note ingestion inside RAG
  const [noteTitle, setNoteTitle] = useState("");
  const [noteText, setNoteText] = useState("");
  const [ingestNotice, setIngestNotice] = useState<string | null>(null);

  const [telemetry, setTelemetry] = useState<TutorProgressSnapshot>(() => loadTutorTelemetry());
  const questionStartRef = useRef<number>(Date.now());

  useEffect(() => {
    checkBackendHealth().then((h) => {
      if (!h.reachable || !h.llmConfigured) {
        setBackendBanner(
          language === "bn"
            ? "বই থেকে নেওয়া নির্ভরযোগ্য ব্যাখ্যা চালু আছে।"
            : "Verified curriculum book mode is active."
        );
      } else {
        setBackendBanner("");
      }
    });
  }, [language]);

  const generated = runQuestionGeneratorAgent({
    memory,
    topicId: selectedTopicId,
    excludeIds: seenIds,
    lastAdaptationReason: lastAdaptationNote,
  });

  const activeQuestion: CurriculumQuestionItem =
    mode === "pretest"
      ? preQuestions[benchStep] || preQuestions[0]
      : mode === "posttest"
      ? postQuestions[benchStep] || postQuestions[0]
      : generated.question;

  const topicState = memory.topicStates[selectedTopicId] || memory.topicStates[TOPIC_GRAPH[0].topicId];
  const activeChunk =
    getFullCurriculumIndex().find((c) => c.id === activeQuestion.chunkId) ||
    getFullCurriculumIndex()[0];

  const handleSubmitAdaptive = () => {
    if (selectedIdx === null) return;
    const latencyMs = Math.max(400, Date.now() - questionStartRef.current);
    const correct = selectedIdx === activeQuestion.correctIndex;

    if (mode === "pretest" || mode === "posttest") {
      const list = mode === "pretest" ? preQuestions : postQuestions;
      const newCorrect = benchCorrect + (correct ? 1 : 0);
      if (benchStep + 1 < list.length) {
        setBenchCorrect(newCorrect);
        setBenchStep((s) => s + 1);
        setSelectedIdx(null);
        setUsedHint(false);
        questionStartRef.current = Date.now();
        return;
      }

      const finalPct = Math.round((newCorrect / list.length) * 100);
      const nextTopicStates = { ...memory.topicStates };
      for (const item of list) {
        const prev = nextTopicStates[item.topicId];
        if (!prev) continue;
        const pre = mode === "pretest" ? finalPct : prev.preScorePct;
        const post = mode === "posttest" ? finalPct : prev.postScorePct;
        nextTopicStates[item.topicId] = {
          ...prev,
          preScorePct: pre,
          postScorePct: post,
          normalizedGain: computeNormalizedGain(pre, post),
          timeOnTaskSec: prev.timeOnTaskSec + Math.round(latencyMs / 1000),
          hintsUsed: prev.hintsUsed + (usedHint ? 1 : 0),
        };
      }
      const nextMem = { ...memory, topicStates: nextTopicStates };
      syncMemory(nextMem);

      const nextTel = {
        ...telemetry,
        preScorePct: mode === "pretest" ? finalPct : telemetry.preScorePct,
        postScorePct: mode === "posttest" ? finalPct : telemetry.postScorePct,
      };
      recordPilotEvent({
        eventType: mode === "pretest" ? "pretest_completed" : "posttest_completed",
        handleOrId: memory.handle || memory.learnerId,
        isSynthetic: memory.isSynthetic,
        topicId: selectedTopicId,
        metadata: { itemsCount: list.length },
      });
      setTelemetry(nextTel);
      saveTutorTelemetry(nextTel);
      onTelemetryChange?.(nextTel);

      setMode("adaptive");
      setBenchStep(0);
      setBenchCorrect(0);
      setSelectedIdx(null);
      setUsedHint(false);
      questionStartRef.current = Date.now();
      return;
    }

    const { updatedMemory, adaptation } = runProfileAndProgressUpdate({
      memory,
      topicId: activeQuestion.topicId,
      questionId: activeQuestion.id,
      bloomAttempted: activeQuestion.bloomLevel,
      correct,
      latencyMs,
      usedHint,
      whyThisQuestion: generated.whyThisQuestionEn,
    });

    const ret = adaptation.reteachRecommended
      ? runRetrieverAgent(activeQuestion.promptEn, activeQuestion.topicId).topChunk
      : null;

    if (adaptation.reteachRecommended) {
      recordPilotEvent({
        eventType: "adaptive_reteach_triggered",
        handleOrId: memory.handle || memory.learnerId,
        isSynthetic: memory.isSynthetic,
        topicId: activeQuestion.topicId,
        bloomLevel: adaptation.nextBloom,
      });
    }
    if (adaptation.nextBloom > topicState.bloomLevel) {
      recordPilotEvent({
        eventType: "bloom_level_advanced",
        handleOrId: memory.handle || memory.learnerId,
        isSynthetic: memory.isSynthetic,
        topicId: activeQuestion.topicId,
        bloomLevel: adaptation.nextBloom,
      });
    }
    if (adaptation.quadrant === "fast_wrong_slip") {
      recordPilotEvent({
        eventType: "adaptive_hint_triggered",
        handleOrId: memory.handle || memory.learnerId,
        isSynthetic: memory.isSynthetic,
        topicId: activeQuestion.topicId,
        metadata: { trigger: "rapid_guess_slip" },
      });
    }

    syncMemory(updatedMemory);
    setTurnResult({
      correct,
      latencyMs,
      quadrant: adaptation.quadrant,
      reason: language === "bn" ? adaptation.reasonBn : adaptation.reasonEn,
      reteachChunk: ret,
    });
    setLastAdaptationNote(adaptation.reasonEn);

    const newTotal = telemetry.totalAttempts + 1;
    const nextTel: TutorProgressSnapshot = {
      ...telemetry,
      totalAttempts: newTotal,
      correctAttempts: telemetry.correctAttempts + (correct ? 1 : 0),
      currentBloomLevel: adaptation.nextBloom,
      avgLatencyMs: Math.round(
        (telemetry.avgLatencyMs * telemetry.totalAttempts + latencyMs) / newTotal
      ),
    };
    setTelemetry(nextTel);
    saveTutorTelemetry(nextTel);
    onTelemetryChange?.(nextTel);
    if (correct) addReward(40, 20);
  };

  const handleNextAdaptive = () => {
    setSeenIds((prev) => [...prev.slice(-8), activeQuestion.id]);
    setSelectedIdx(null);
    setUsedHint(false);
    setTurnResult(null);
    questionStartRef.current = Date.now();
  };

  const handleRunRagQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ragQuery.trim()) return;
    setRagLoading(true);

    const { outcome: guardOut, trace: guardTrace } = runGuardrailAgent(ragQuery);
    if (!guardOut.safe) {
      syncMemory({ ...memory, lastTrace: [guardTrace] });
      setRagOutput({
        grounded: false,
        statusMessage: `Blocked by GuardrailAgent (${guardOut.flags.join(", ")}).`,
        citations: [],
      });
      setRagLoading(false);
      return;
    }

    const ret = runRetrieverAgent(guardOut.sanitizedText);
    // Also query full 366-page NCTB Physics index (local static index + Worker /rag-search)
    const [fullBookHits, workerRag] = await Promise.all([
      retrieveFromFullBookIndex(guardOut.sanitizedText, 3),
      queryWorkerRagIndex(guardOut.sanitizedText, 3),
    ]);

    const mergedIndexPassages: CurriculumChunk[] = (fullBookHits.length
      ? fullBookHits
      : workerRag.hits.map((w) => ({
          id: w.id,
          book: "পদার্থবিজ্ঞান: নবম ও দশম শ্রেণি (NCTB)",
          editionYear: w.editionYear,
          chapterNumber: w.chapterNumber,
          chapterTitleBn: w.chapterTitleBn,
          chapterTitleEn: `Physics Ch. ${w.chapterNumber}`,
          section: w.section,
          bookPage: w.bookPage,
          text: w.text,
          cosineScore: w.score,
        }))
    ).map((hit) => ({
      id: hit.id,
      subject: "Physics",
      grade: "Class 9-10",
      chapter: `NCTB ${hit.editionYear} · Ch. ${hit.chapterNumber} · p. ${hit.bookPage}`,
      editionYear: hit.editionYear,
      bookPage: hit.bookPage,
      topicId: "phy-kinematics",
      topicName: hit.section,
      topicNameBn: `${hit.chapterTitleBn} (পৃষ্ঠা ${hit.bookPage})`,
      source: "NCTB",
      license: "NCTB 2026 Free Textbook Attribution",
      referenceUrl: "https://nctb.gov.bd/",
      bloomLevel: 2,
      prerequisiteIds: [],
      keywords: [],
      titleEn: `${hit.chapterTitleEn} - ${hit.section} (p. ${hit.bookPage})`,
      titleBn: `${hit.chapterTitleBn} · অধ্যায় ${hit.chapterNumber} · পৃষ্ঠা ${hit.bookPage}`,
      textEn: hit.text,
      textBn: hit.text,
      embedding: buildSparseEmbedding(hit.text),
    }));

    const combinedCitations = [...mergedIndexPassages, ...ret.allChunks].slice(0, 4);

    if (!ret.grounded && combinedCitations.length === 0) {
      syncMemory({ ...memory, lastTrace: [guardTrace, ret.trace] });
      setRagOutput({
        grounded: false,
        statusMessage:
          language === "bn"
            ? "দুঃখিত, ইনডেক্স করা পদার্থবিজ্ঞান বা রসায়ন সিলেবাসে এই প্রশ্নের সাথে প্রাসঙ্গিক কোনো নির্ভরযোগ্য অংশ পাওয়া যায়নি।"
            : ret.reason,
        citations: [],
      });
      setRagLoading(false);
      return;
    }

    const serverRes = await requestServerTutorSynthesis({
      query: guardOut.sanitizedText,
      passages: combinedCitations.map((c) => ({
        id: c.id,
        title: language === "bn" ? c.titleBn : c.titleEn,
        source: `${c.source} · ${c.chapter}`,
        text: language === "bn" ? c.textBn : c.textEn,
      })),
      language,
      userHandle: memory.handle,
      demoMode: memory.isSynthetic,
    });

    syncMemory({ ...memory, lastTrace: [guardTrace, ret.trace] });
    recordPilotEvent({
      eventType: "ai_feedback_received",
      handleOrId: memory.handle || memory.learnerId,
      isSynthetic: memory.isSynthetic,
      topicId: selectedTopicId,
      metadata: { mode: serverRes.mode },
    });
    setRagOutput({
      grounded: true,
      statusMessage: ret.reason,
      citations: combinedCitations,
      serverAnswer: serverRes.answer,
      serverNotice: serverRes.friendlyBn || serverRes.notice,
    });
    setRagLoading(false);
  };

  const handleIngestCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteText.trim()) return;
    const chunks = ingestCustomDocument({
      title: noteTitle.trim(),
      rawText: noteText.trim(),
      subject: TOPIC_GRAPH.find((t) => t.topicId === selectedTopicId)?.subject || "Physics",
      grade: memory.grade,
      topicName: TOPIC_GRAPH.find((t) => t.topicId === selectedTopicId)?.titleEn || "Notes",
    });
    setIngestNotice(`Chunked & indexed ${chunks.length} new passage(s) into local vector store.`);
    setNoteTitle("");
    setNoteText("");
  };

  const prePct = topicState?.preScorePct ?? null;
  const postPct = topicState?.postScorePct ?? null;
  const improvedPct = prePct !== null && postPct !== null ? postPct - prePct : null;

  return (
    <div className="space-y-6">
      {backendBanner && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>{backendBanner}</span>
          </div>
          {memory.isSynthetic && (
            <Badge variant="warning">Synthetic demo data</Badge>
          )}
        </div>
      )}

      {/* Topic Selector + Equivalent Pre/Post Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-3 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="w-full sm:w-64">
                <Select
                  aria-label="Select topic"
                  value={selectedTopicId}
                  onChange={(e) => {
                    setSelectedTopicId(e.target.value);
                    setSelectedIdx(null);
                    setTurnResult(null);
                    questionStartRef.current = Date.now();
                  }}
                >
                  {TOPIC_GRAPH.map((t) => (
                    <option key={t.topicId} value={t.topicId}>
                      {t.subject}: {language === "bn" ? t.titleBn : t.titleEn}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <Button
                  size="sm"
                  variant={mode === "pretest" ? "default" : "outline"}
                  onClick={() => {
                    setMode("pretest");
                    setBenchStep(0);
                    setBenchCorrect(0);
                    setSelectedIdx(null);
                    questionStartRef.current = Date.now();
                  }}
                >
                  Pre-Test Form A ({prePct ?? "--"}%)
                </Button>
                <Button
                  size="sm"
                  variant={mode === "adaptive" ? "default" : "outline"}
                  onClick={() => {
                    setMode("adaptive");
                    setSelectedIdx(null);
                    setTurnResult(null);
                  }}
                >
                  Adaptive Practice
                </Button>
                <Button
                  size="sm"
                  variant={mode === "posttest" ? "default" : "outline"}
                  onClick={() => {
                    setMode("posttest");
                    setBenchStep(0);
                    setBenchCorrect(0);
                    setSelectedIdx(null);
                    questionStartRef.current = Date.now();
                  }}
                >
                  Post-Test Form B ({postPct ?? "--"}%)
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <Badge variant="success">
                  {language === "bn"
                    ? `স্তর ${activeQuestion.bloomLevel}: ${BLOOM_MAP[activeQuestion.bloomLevel].labelBn}`
                    : `Level ${activeQuestion.bloomLevel}: ${BLOOM_MAP[activeQuestion.bloomLevel].name}`}
                </Badge>
                <Badge variant="outline" className="text-[10px]">
                  {activeChunk.source} &middot; {activeChunk.chapter}
                </Badge>
              </div>
              <button
                type="button"
                onClick={() => setShowWhy((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{language === "bn" ? "কেন এই প্রশ্ন?" : "Why this question?"}</span>
              </button>
            </div>

            {showWhy && (
              <div className="rounded-lg border border-primary/25 bg-primary/5 p-3 text-xs text-muted-foreground leading-relaxed">
                <span className="font-semibold text-foreground">
                  {language === "bn" ? "কেন এই প্রশ্ন: " : "Why this question: "}
                </span>
                {mode === "pretest"
                  ? language === "bn"
                    ? "অধ্যায় শুরুর আগে তোমার প্রাথমিক প্রস্তুতি দেখার প্রশ্ন।"
                    : "Baseline question checking your starting comfort with this topic."
                  : mode === "posttest"
                  ? language === "bn"
                    ? "অনুশীলনের পর তোমার আসল উন্নতি যাচাইয়ের প্রশ্ন।"
                    : "Final check using fresh numbers to confirm your improvement."
                  : language === "bn"
                  ? generated.whyThisQuestionBn
                  : generated.whyThisQuestionEn}
              </div>
            )}
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="text-base font-semibold text-foreground leading-snug">
              <MathText text={language === "bn" ? activeQuestion.promptBn : activeQuestion.promptEn} />
            </div>

            <div className="space-y-2">
              {(language === "bn" ? activeQuestion.optionsBn : activeQuestion.options).map(
                (opt, idx) => {
                  const chosen = selectedIdx === idx;
                  const showOutcome = turnResult !== null && mode === "adaptive";
                  const isCorrectOpt = idx === activeQuestion.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={showOutcome}
                      onClick={() => setSelectedIdx(idx)}
                      className={`w-full rounded-xl border p-3.5 text-left text-sm transition-colors flex items-center justify-between gap-2 ${
                        showOutcome && isCorrectOpt
                          ? "border-primary bg-primary/15 text-foreground"
                          : showOutcome && chosen && !isCorrectOpt
                          ? "border-destructive bg-destructive/15 text-foreground"
                          : chosen
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-card hover:bg-muted/50 text-foreground"
                      }`}
                    >
                      <span>
                        <MathText text={opt} />
                      </span>
                      {showOutcome && isCorrectOpt && (
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                      )}
                      {showOutcome && chosen && !isCorrectOpt && (
                        <XCircle className="h-4 w-4 text-destructive shrink-0" />
                      )}
                    </button>
                  );
                }
              )}
            </div>

            {usedHint && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-foreground">
                <span className="font-semibold">{language === "bn" ? "ক্লু: " : "Hint: "}</span>
                <MathText text={language === "bn" ? activeQuestion.hintBn : activeQuestion.hintEn} />
              </div>
            )}

            {turnResult && (
              <div
                className={`rounded-xl border p-4 space-y-2 text-xs ${
                  turnResult.correct
                    ? "border-primary/40 bg-primary/10"
                    : "border-amber-500/40 bg-amber-500/10"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-foreground flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    {language === "bn"
                      ? `সময় লেগেছে ${(turnResult.latencyMs / 1000).toFixed(1)} সেকেন্ড`
                      : `Response ${(turnResult.latencyMs / 1000).toFixed(1)}s`}
                  </span>
                </div>
                <p className="text-foreground leading-relaxed">{turnResult.reason}</p>
                <p className="text-muted-foreground">
                  <MathText text={language === "bn" ? activeQuestion.explanationBn : activeQuestion.explanationEn} />
                </p>
                {turnResult.reteachChunk && (
                  <div className="rounded-lg border border-border bg-card p-3 mt-2 space-y-1">
                    <div className="font-semibold text-primary">
                      {language === "bn" ? "বইয়ের ব্যাখ্যা" : "Book Reference"} ({turnResult.reteachChunk.source} &middot; {turnResult.reteachChunk.chapter}):
                    </div>
                    <p className="text-muted-foreground">
                      <MathText
                        text={
                          language === "bn"
                            ? turnResult.reteachChunk.textBn
                            : turnResult.reteachChunk.textEn
                        }
                      />
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={usedHint || turnResult !== null}
                onClick={() => {
                  setUsedHint(true);
                  recordPilotEvent({
                    eventType: "adaptive_hint_triggered",
                    handleOrId: memory.handle || memory.learnerId,
                    isSynthetic: memory.isSynthetic,
                    topicId: activeQuestion.topicId,
                    metadata: { trigger: "student_hint_button" },
                  });
                }}
                className="gap-1.5"
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                <span>{language === "bn" ? "ক্লু নিন" : "Show Hint"}</span>
              </Button>

              {turnResult ? (
                <Button onClick={handleNextAdaptive} className="gap-1.5">
                  <span>{language === "bn" ? "পরবর্তী প্রশ্ন" : "Next Adaptive Question"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button disabled={selectedIdx === null} onClick={handleSubmitAdaptive}>
                  {mode === "adaptive"
                    ? language === "bn"
                      ? "উত্তর যাচাই করুন"
                      : "Check Answer"
                    : "Submit Test Item"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right 5 Cols: Pre/Post Score Card + Curriculum RAG Q&A */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Topic Score Gain &amp; Mastery</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-border bg-muted/30 p-2.5">
                  <div className="text-muted-foreground">Pre-Test</div>
                  <div className="font-mono font-semibold text-base">
                    {prePct !== null ? `${prePct}%` : "--"}
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-muted/30 p-2.5">
                  <div className="text-muted-foreground">Post-Test</div>
                  <div className="font-mono font-semibold text-base">
                    {postPct !== null ? `${postPct}%` : "--"}
                  </div>
                </div>
                <div className="rounded-lg border border-primary/30 bg-primary/10 p-2.5">
                  <div className="text-muted-foreground">
                    {language === "bn" ? "উন্নতি" : "Improved"}
                  </div>
                  <div className="font-mono font-semibold text-base text-primary">
                    {improvedPct !== null ? `${improvedPct >= 0 ? "+" : ""}${improvedPct}%` : "--"}
                  </div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1 text-muted-foreground">
                  <span>{language === "bn" ? "অধ্যায়ের দক্ষতা" : "Topic Mastery"}</span>
                  <span className="font-mono">{topicState?.masteryPct ?? 40}%</span>
                </div>
                <Progress value={topicState?.masteryPct ?? 40} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {/* Book Search & Citations (Plain Language) */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <span>{language === "bn" ? "পাঠ্যবই থেকে উত্তর ও প্রমাণ" : "Ask Your Textbook"}</span>
              </CardTitle>
              <CardDescription className="text-xs">
                {language === "bn"
                  ? "পদার্থবিজ্ঞান বা রসায়নের প্রশ্ন লিখো; বইয়ে না থাকলে সিস্টেম অনুমান করবে না।"
                  : "Ask Physics or Chemistry questions. Out-of-scope questions are answered honestly without guessing."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleRunRagQuery} className="flex gap-2">
                <Input
                  value={ragQuery}
                  onChange={(e) => setRagQuery(e.target.value)}
                  placeholder={
                    language === "bn"
                      ? "যেমন: গতিশক্তি দ্বিগুণ বা বেগ কাকে বলে..."
                      : "Ask e.g. kinetic energy doubled..."
                  }
                  className="text-xs"
                />
                <Button type="submit" size="sm" disabled={ragLoading} className="gap-1.5 shrink-0">
                  <Search className="h-3.5 w-3.5" />
                  <span>{ragLoading ? "..." : language === "bn" ? "জিজ্ঞাসা" : "Ask"}</span>
                </Button>
              </form>

              {ragOutput && (
                <div className="space-y-2 text-xs">
                  {!ragOutput.grounded ? (
                    <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-foreground space-y-1">
                      <span className="font-semibold block">
                        {language === "bn" ? "বইয়ে এই তথ্য পাওয়া যায়নি:" : "Not Found in Loaded Books:"}
                      </span>
                      <p>{formatFriendlyError(language)}</p>
                    </div>
                  ) : (
                    <>
                      {ragOutput.serverAnswer && (
                        <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-foreground leading-relaxed">
                          <MathText text={ragOutput.serverAnswer} />
                        </div>
                      )}
                      {ragOutput.citations.map((c) => (
                        <div key={c.id} className="rounded-lg border border-border bg-muted/30 p-3 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-foreground">
                              {language === "bn" ? c.titleBn : c.titleEn}
                            </span>
                            <Badge variant="outline" className="text-[10px]">
                              {c.source} · {c.chapter}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground leading-relaxed">
                            <MathText text={language === "bn" ? c.textBn : c.textEn} />
                          </p>
                          <a
                            href={c.referenceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                          >
                            <span>{language === "bn" ? "উৎস দেখো" : "Source Citation"}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              {/* Upload Personal Study Notes */}
              <form onSubmit={handleIngestCustom} className="border-t border-border pt-3 space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Upload className="h-3 w-3 text-primary" />
                  <span>{language === "bn" ? "তোমার নিজের নোট যোগ করো" : "Add Your Study Notes"}</span>
                </div>
                <Input
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder={language === "bn" ? "নোটের নাম" : "Note title"}
                  className="h-8 text-xs"
                />
                <textarea
                  rows={2}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder={language === "bn" ? "বইয়ের অংশ এখানে পেস্ট করো..." : "Paste textbook paragraph here..."}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs"
                />
                <Button type="submit" size="sm" variant="outline" className="w-full">
                  {language === "bn" ? "নোট সংরক্ষণ করো" : "Save Study Notes"}
                </Button>
                {ingestNotice && (
                  <p className="text-[11px] text-primary font-medium">{ingestNotice}</p>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
