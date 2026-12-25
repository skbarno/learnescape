"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { getMcqsForChapter, reportTaskProblem } from "@/lib/task-schemas";
import { MathText } from "@/components/shared/MathText";
import { useToast } from "@/components/shared/ToastProvider";
import { CheckCircle2, AlertCircle, ArrowRight, Lock, Unlock, RefreshCw, Flag, BookOpen } from "lucide-react";

interface Chamber1Props {
  chapterId?: string;
  data: {
    titleEn: string;
    titleBn: string;
    questionEn: string;
    questionBn: string;
    options: { id: string; textEn: string; textBn: string; isCorrect: boolean }[];
  };
  onComplete: () => void;
  onWrongAnswer?: (hintBn?: string, hintEn?: string) => void;
}

export const Chamber1Recall: React.FC<Chamber1Props> = ({ chapterId = "phy-c9-ch01", data, onComplete, onWrongAnswer }) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();

  const examMcqs = getMcqsForChapter(chapterId);
  const [mcqIndex, setMcqIndex] = useState(0);
  const [variantAttempt, setVariantAttempt] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [reported, setReported] = useState(false);

  const activeTask = examMcqs[mcqIndex % examMcqs.length];
  const useVariant = variantAttempt > 0 && activeTask.variants && activeTask.variants.length > 0;
  const activeVariant = useVariant
    ? activeTask.variants![(variantAttempt - 1) % activeTask.variants!.length]
    : null;

  const promptBn = activeVariant ? activeVariant.promptBn : activeTask.promptBn || data.questionBn;
  const promptEn = activeVariant ? activeVariant.promptEn : activeTask.promptEn || data.questionEn;
  const optionsBn = activeVariant ? activeVariant.optionsBn : activeTask.optionsBn;
  const optionsEn = activeVariant ? activeVariant.optionsEn : activeTask.optionsEn;
  const correctIdx = activeVariant ? activeVariant.correctIndex : activeTask.correctIndex;

  const handleSubmit = () => {
    if (selectedIdx === null) return;
    const correct = selectedIdx === correctIdx;
    setIsSubmitted(true);
    setIsCorrect(correct);
    if (correct) {
      setTimeout(onComplete, 950);
    } else if (onWrongAnswer) {
      onWrongAnswer(activeTask.hintLadderBn[0], activeTask.hintLadderEn[0]);
    }
  };

  const handleRetryNewVariant = () => {
    setSelectedIdx(null);
    setIsSubmitted(false);
    setIsCorrect(null);
    if (activeTask.variants && activeTask.variants.length > 0 && variantAttempt === 0) {
      setVariantAttempt(1);
    } else {
      setMcqIndex((i) => i + 1);
      setVariantAttempt(0);
    }
  };

  const handleReport = () => {
    reportTaskProblem({
      taskId: activeTask.id,
      chapterId,
      reason: "Student flagged MCQ for admin check",
      reportedBy: user?.username || "guest",
    });
    setReported(true);
    toast({
      title: language === "bn" ? "রিপোর্ট পাঠানো হয়েছে" : "Reported",
      description: language === "bn" ? "অ্যাডমিন রিভিউতে যুক্ত হয়েছে।" : "Queued for admin review.",
      variant: "success",
    });
  };

  const subtypeBadge =
    activeTask.subtype === "multi_statement"
      ? language === "bn"
        ? "বহুপদী সমাপ্তিসূচক বহুনির্বাচনি"
        : "Multi-Statement MCQ"
      : activeTask.subtype === "common_stem"
      ? language === "bn"
        ? "অভিন্ন তথ্যভিত্তিক বহুনির্বাচনি"
        : "Common-Stem MCQ"
      : language === "bn"
      ? "সাধারণ বহুনির্বাচনি"
      : "Standard MCQ";

  return (
    <div className="space-y-5">
      <div className="border-b border-border/60 pb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider mb-1">
            <Lock className="w-3.5 h-3.5" />
            <span>{language === "bn" ? `চেম্বার ১ · ${subtypeBadge}` : `Chamber 1 · ${subtypeBadge}`}</span>
          </div>
          <h3 className="text-lg font-bold text-foreground">
            {language === "bn" ? data.titleBn : data.titleEn}
          </h3>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <BookOpen className="w-3 h-3 text-primary" />
            <span>
              {language === "bn"
                ? `${activeTask.sourceBookBn}, পৃষ্ঠা ${activeTask.pageNumber}`
                : `${activeTask.sourceBookEn}, p.${activeTask.pageNumber}`}
            </span>
          </div>
        </div>
        <button
          type="button"
          disabled={reported}
          onClick={handleReport}
          className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground disabled:opacity-50"
        >
          <Flag className="w-3.5 h-3.5" />
          <span>{reported ? (language === "bn" ? "রিপোর্ট হয়েছে" : "Reported") : (language === "bn" ? "সমস্যা রিপোর্ট" : "Report")}</span>
        </button>
      </div>

      {/* Common Stem / উদ্দীপক (for common_stem) */}
      {(activeTask.stemBn || activeTask.stemEn) && !activeVariant && (
        <div className="p-3.5 rounded-xl bg-primary/5 border border-primary/25 text-xs sm:text-sm leading-relaxed">
          <MathText text={language === "bn" ? activeTask.stemBn || "" : activeTask.stemEn || ""} />
        </div>
      )}

      {/* Question Prompt + Multi-statement clauses i, ii, iii */}
      <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2.5">
        <div className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
          <MathText text={language === "bn" ? promptBn : promptEn} />
        </div>
        {activeTask.statementsBn && !activeVariant && (
          <ul className="space-y-1.5 pl-1 text-xs sm:text-sm text-muted-foreground">
            {(language === "bn" ? activeTask.statementsBn : activeTask.statementsEn || []).map((st, i) => (
              <li key={i}>
                <MathText text={st} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(language === "bn" ? optionsBn : optionsEn).map((opt, idx) => {
          const isSelected = selectedIdx === idx;
          let borderClasses = "border-border hover:border-primary";
          let bgClasses = "bg-card";

          if (isSubmitted) {
            if (idx === correctIdx) {
              borderClasses = "border-emerald-500 ring-2 ring-emerald-500/30";
              bgClasses = "bg-emerald-500/10";
            } else if (isSelected && idx !== correctIdx) {
              borderClasses = "border-red-500 ring-2 ring-red-500/30";
              bgClasses = "bg-red-500/10";
            }
          } else if (isSelected) {
            borderClasses = "border-primary ring-2 ring-primary/30";
            bgClasses = "bg-primary/10";
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                if (!isSubmitted) {
                  setSelectedIdx(idx);
                }
              }}
              className={`p-3.5 rounded-xl border text-left transition-all ${borderClasses} ${bgClasses} flex items-start justify-between gap-3`}
            >
              <span className="text-sm font-medium text-foreground">
                <MathText text={opt} />
              </span>
              {isSubmitted && idx === correctIdx && (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              )}
              {isSubmitted && isSelected && idx !== correctIdx && (
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60">
        <div>
          {isSubmitted && !isCorrect && (
            <div className="space-y-1">
              <p className="text-xs font-semibold text-red-500">
                {language === "bn"
                  ? "সঠিক হয়নি। নতুন প্রশ্ন দিয়ে আবার চেষ্টা করো।"
                  : "Not quite right. Try a fresh variant question."}
              </p>
              <p className="text-[11px] text-muted-foreground">
                <MathText text={language === "bn" ? activeTask.hintLadderBn[0] : activeTask.hintLadderEn[0]} />
              </p>
            </div>
          )}
          {isSubmitted && isCorrect && (
            <p className="text-xs font-semibold text-emerald-500 flex items-center gap-1.5">
              <Unlock className="w-4 h-4" />
              <span>{language === "bn" ? "সঠিক! পরবর্তী ধাপে যাচ্ছি..." : "Correct! Unlocking next station..."}</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isSubmitted && !isCorrect && (
            <button
              type="button"
              onClick={handleRetryNewVariant}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-primary/40 bg-primary/10 text-primary font-semibold text-xs hover:bg-primary/15"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{language === "bn" ? "নতুন প্রশ্ন চেষ্টা করো" : "Retry New Variant"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={selectedIdx === null || (isSubmitted && isCorrect === true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-all shadow-md"
          >
            <span>{language === "bn" ? "লক মেলান" : "Unlock Seal"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
