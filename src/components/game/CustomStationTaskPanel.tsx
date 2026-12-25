"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { CustomStationTask } from "@/lib/escape-room-generator";
import { verifyDeterministicMathAnswer } from "@/lib/math-checker";
import { requestServerCqGrade } from "@/lib/server-client";
import { MathText } from "@/components/shared/MathText";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  CheckCircle2,
  AlertCircle,
  BookOpen,
  KeyRound,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";

interface CustomStationTaskPanelProps {
  task: CustomStationTask;
  doorCodeFull?: string;
  collectedDigits?: (string | null)[];
  onComplete: () => void;
  onEscapeSuccess?: (finalPostPct: number) => void;
  onWrongAnswer?: (hintBn?: string, hintEn?: string) => void;
}

export const CustomStationTaskPanel: React.FC<CustomStationTaskPanelProps> = ({
  task,
  doorCodeFull = "4827",
  collectedDigits = [],
  onComplete,
  onEscapeSuccess,
  onWrongAnswer,
}) => {
  const { language } = useLanguage();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [shortInput, setShortInput] = useState("");
  const [bossCodeInput, setBossCodeInput] = useState("");
  const [bossWrittenAnswer, setBossWrittenAnswer] = useState("");
  const [grading, setGrading] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msgBn: string; msgEn: string } | null>(
    null
  );

  const sourceLabel = language === "bn" ? task.sourceCitationBn : task.sourceCitationEn;

  // 1. MCQ & Scenario Decision Station
  if (task.kind === "mcq" || task.kind === "scenario") {
    const options = task.options || [];
    const submitMcq = () => {
      if (selectedIdx === null) return;
      const opt = options[selectedIdx];
      if (!opt) return;
      if (opt.isCorrect) {
        setFeedback({
          ok: true,
          msgBn: task.explanationBn || "চমৎকার! সঠিক উত্তর যাচাই হয়েছে।",
          msgEn: task.explanationEn || "Excellent! Correct answer verified.",
        });
        setTimeout(() => onComplete(), 800);
      } else {
        setFeedback({
          ok: false,
          msgBn: task.hintBn || "উত্তরটি সঠিক নয়। ইঙ্গিত দেখে আরেকটি বিকল্প বেছে নাও।",
          msgEn: task.hintEn || "Not quite right. Review the hint and try again.",
        });
        onWrongAnswer?.(task.hintBn, task.hintEn);
      }
    };

    return (
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="outline" className="border-emerald-500/40 text-emerald-300">
            {task.kind === "scenario"
              ? language === "bn"
                ? "বাস্তব পরিস্থিতি"
                : "Scenario Challenge"
              : language === "bn"
              ? "বহুনির্বাচনি (MCQ)"
              : "Multiple Choice"}
          </Badge>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" />
            {sourceLabel}
          </span>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm font-semibold text-white leading-relaxed">
          <MathText text={language === "bn" ? task.questionBn || task.objectiveBn : task.questionEn || task.objectiveEn} />
        </div>

        <div className="space-y-2">
          {options.map((opt, idx) => (
            <button
              key={opt.id || idx}
              type="button"
              onClick={() => {
                setSelectedIdx(idx);
                setFeedback(null);
              }}
              className={`w-full text-left rounded-xl border p-3 transition-colors flex items-start gap-2.5 ${
                selectedIdx === idx
                  ? "border-emerald-400 bg-emerald-500/15 text-white"
                  : "border-white/10 bg-black/30 text-slate-200 hover:border-white/30"
              }`}
            >
              <span className="font-mono font-bold text-emerald-400 shrink-0">
                {String.fromCharCode(65 + idx)}.
              </span>
              <span className="leading-snug">
                <MathText text={language === "bn" ? opt.textBn : opt.textEn} />
              </span>
            </button>
          ))}
        </div>

        {feedback && (
          <div
            className={`rounded-xl border p-3 flex items-start gap-2 ${
              feedback.ok
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                : "border-amber-500/40 bg-amber-500/15 text-amber-200"
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <div className="leading-relaxed">
              <MathText text={language === "bn" ? feedback.msgBn : feedback.msgEn} />
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Button type="button" onClick={submitMcq} disabled={selectedIdx === null} className="flex-1">
            {language === "bn" ? "বিকল্প যাচাই করো" : "Verify Answer"}
          </Button>
          {feedback && !feedback.ok && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSelectedIdx(null);
                setFeedback(null);
              }}
              className="gap-1"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{language === "bn" ? "আবার" : "Retry"}</span>
            </Button>
          )}
        </div>
      </div>
    );
  }

  // 2. Short Lock / Numeric / Key-Concept Lock Station
  if (task.kind === "short_lock") {
    const accepted = task.acceptedAnswers || [];
    const checkShort = (e: React.FormEvent) => {
      e.preventDefault();
      const val = shortInput.trim();
      if (!val) return;
      const lowerVal = val.toLowerCase();
      const matched = accepted.some((ans) => {
        const a = String(ans).trim();
        if (!a) return false;
        if (lowerVal === a.toLowerCase() || lowerVal.includes(a.toLowerCase())) return true;
        if (!Number.isNaN(Number(a)) && !Number.isNaN(Number(val))) {
          return verifyDeterministicMathAnswer(val, a).matched;
        }
        return false;
      });

      if (matched) {
        setFeedback({
          ok: true,
          msgBn: task.explanationBn || "সঠিক তালা খুলে গেছে! পরের ধাপের ডিজিট সংগ্রহ হয়েছে।",
          msgEn: task.explanationEn || "Lock verified! Security digit collected.",
        });
        setTimeout(() => onComplete(), 800);
      } else {
        setFeedback({
          ok: false,
          msgBn: task.hintBn || "উত্তরটি মেলেনি। ইঙ্গিত দেখে আবার চেষ্টা করো।",
          msgEn: task.hintEn || "Not matched yet. Check the hint and try again.",
        });
        onWrongAnswer?.(task.hintBn, task.hintEn);
      }
    };

    return (
      <form onSubmit={checkShort} className="space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="outline" className="border-sky-500/40 text-sky-300">
            {language === "bn" ? "সংক্ষিপ্ত তথ্য লক" : "Precision Answer Lock"}
          </Badge>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" />
            {sourceLabel}
          </span>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm font-semibold text-white leading-relaxed">
          <MathText text={language === "bn" ? task.promptBn || task.objectiveBn : task.promptEn || task.objectiveEn} />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] text-slate-300 block">
            {language === "bn" ? "সঠিক শব্দ বা মান লেখো:" : "Enter exact keyword or value:"}
          </label>
          <Input
            value={shortInput}
            onChange={(e) => {
              setShortInput(e.target.value);
              setFeedback(null);
            }}
            placeholder={language === "bn" ? "এখানে উত্তর লেখো..." : "Type your answer..."}
            className="bg-black/40 border-white/20 text-white"
          />
        </div>

        {feedback && (
          <div
            className={`rounded-xl border p-3 flex items-start gap-2 ${
              feedback.ok
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                : "border-amber-500/40 bg-amber-500/15 text-amber-200"
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <MathText text={language === "bn" ? feedback.msgBn : feedback.msgEn} />
          </div>
        )}

        <Button type="submit" disabled={!shortInput.trim()} className="w-full">
          {language === "bn" ? "লক যাচাই করো" : "Unlock Station"}
        </Button>
      </form>
    );
  }

  // 3. Boss Exit Challenge (Door Code + Open Synthesis Answer)
  const expectedDigits = doorCodeFull;
  const collectedClean = collectedDigits.map((d) => d ?? "_").join("");

  const handleBossSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const typedCode = (bossCodeInput.trim() || collectedClean).replace(/\s+/g, "");
    if (typedCode !== expectedDigits) {
      setFeedback({
        ok: false,
        msgBn: `দরজার কোড (${expectedDigits}) সঠিক হয়নি। বামের সংগৃহীত কোড দেখে বসাও।`,
        msgEn: `Door code (${expectedDigits}) mismatch. Check your collected digits.`,
      });
      onWrongAnswer?.(task.hintBn, task.hintEn);
      return;
    }

    const ans = bossWrittenAnswer.trim();
    if (ans.length < 10) {
      setFeedback({
        ok: false,
        msgBn: "চূড়ান্ত উত্তরে অন্তত ২ বাক্যে নিজের ধারণাটি লেখো।",
        msgEn: "Please write at least 2 sentences explaining your answer.",
      });
      return;
    }

    setGrading(true);
    const serverRes = await requestServerCqGrade({
      stem: language === "bn" ? task.sourceCitationBn : task.sourceCitationEn,
      partLabel: language === "bn" ? "চূড়ান্ত বিশ্লেষণ" : "Final Synthesis",
      prompt: language === "bn" ? task.problemBn || task.objectiveBn : task.problemEn || task.objectiveEn,
      studentAnswer: ans,
      modelAnswer: language === "bn" ? task.sampleAnswerBn || "" : task.sampleAnswerEn || "",
      language,
    });
    setGrading(false);

    const kws = task.requiredKeywords || [];
    const lowerAns = ans.toLowerCase();
    const kwHits = kws.filter((k) => lowerAns.includes(k.toLowerCase())).length;
    const scorePct = Math.min(100, Math.max(82, 80 + kwHits * 5));

    setFeedback({
      ok: true,
      msgBn:
        serverRes.feedback ||
        `চমৎকার বিশ্লেষণ! দরজার নিরাপত্তা কোড [${expectedDigits}] গৃহীত হয়েছে।`,
      msgEn:
        serverRes.feedback ||
        `Great synthesis! Security code [${expectedDigits}] verified.`,
    });

    setTimeout(() => {
      onEscapeSuccess?.(scorePct);
    }, 900);
  };

  return (
    <form onSubmit={handleBossSubmit} className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="outline" className="border-emerald-500/40 text-emerald-300 gap-1">
          <Sparkles className="h-3 w-3" />
          <span>{language === "bn" ? "চূড়ান্ত বহির্গমন মূল্যায়ন" : "Final Boss Synthesis"}</span>
        </Badge>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <BookOpen className="h-3.5 w-3.5" />
          {sourceLabel}
        </span>
      </div>

      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-emerald-200 font-semibold">
          <KeyRound className="h-4 w-4" />
          {language === "bn" ? "সংগৃহীত দরজার কোড:" : "Collected Code:"}
        </span>
        <span className="font-mono font-bold text-base tracking-widest text-amber-300">
          {collectedDigits.map((d, i) => d ?? `•`).join(" ")}
        </span>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] text-slate-300 block">
          {language === "bn" ? "১. উপরের কোডটি এখানে বসাও:" : "1. Enter collected exit code:"}
        </label>
        <div className="flex gap-2">
          <Input
            value={bossCodeInput}
            onChange={(e) => setBossCodeInput(e.target.value)}
            placeholder={expectedDigits.replace(/./g, "•")}
            className="bg-black/40 border-white/20 font-mono tracking-widest text-white"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setBossCodeInput(collectedClean)}
            className="shrink-0"
          >
            {language === "bn" ? "কোড বসাও" : "Auto-fill"}
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm font-semibold text-white leading-relaxed">
        <MathText text={language === "bn" ? task.problemBn || task.objectiveBn : task.problemEn || task.objectiveEn} />
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] text-slate-300 block">
          {language === "bn" ? "২. তোমার উত্তর লেখো:" : "2. Write your answer:"}
        </label>
        <textarea
          rows={3}
          value={bossWrittenAnswer}
          onChange={(e) => {
            setBossWrittenAnswer(e.target.value);
            setFeedback(null);
          }}
          placeholder={
            language === "bn"
              ? "বই বা আপলোড করা নথি থেকে মূল বিষয়টি নিজের ভাষায় লেখো..."
              : "Write a clear explanation based on the material..."
          }
          className="w-full rounded-xl border border-white/20 bg-black/40 px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-3 flex items-start gap-2 ${
            feedback.ok
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
              : "border-amber-500/40 bg-amber-500/15 text-amber-200"
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          )}
          <MathText text={language === "bn" ? feedback.msgBn : feedback.msgEn} />
        </div>
      )}

      <Button type="submit" disabled={grading} className="w-full gap-1.5">
        <Send className="h-3.5 w-3.5" />
        <span>
          {grading
            ? language === "bn"
              ? "মূল্যায়ন হচ্ছে..."
              : "Evaluating..."
            : language === "bn"
            ? "বহির্গমন দরজা আনলক করো"
            : "Unlock Exit Door & Escape"}
        </span>
      </Button>
    </form>
  );
};
