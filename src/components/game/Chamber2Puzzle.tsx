"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { verifyDeterministicMathAnswer } from "@/lib/math-checker";
import { MathText } from "@/components/shared/MathText";
import { MathKeyboardInput } from "@/components/shared/MathKeyboardInput";
import { KeyRound, HelpCircle, CheckCircle2, AlertCircle, ArrowRight, RefreshCw } from "lucide-react";

interface Chamber2Props {
  data: {
    titleEn: string;
    titleBn: string;
    promptEn: string;
    promptBn: string;
    puzzleType: "balance" | "match" | "numeric";
    correctAnswer: string;
    hintEn: string;
    hintBn: string;
  };
  onComplete: () => void;
  onPenalty: (seconds: number) => void;
}

export const Chamber2Puzzle: React.FC<Chamber2Props> = ({ data, onComplete, onPenalty }) => {
  const { language } = useLanguage();
  const [inputValue, setInputValue] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [variantOffset, setVariantOffset] = useState(0);

  // If retry requested, swap formula parameter so the student never sees the identical question twice
  const activePromptBn =
    variantOffset === 0
      ? data.promptBn
      : `বিকল্প যাচাই: $u = 4\\text{ m/s}$, $a = ${2 + variantOffset}\\text{ m/s}^2$ এবং $t = 3\\text{ s}$ হলে শেষ বেগ $v = u + at$ কত m/s হবে?`;
  const activePromptEn =
    variantOffset === 0
      ? data.promptEn
      : `Variant Check: Given $u = 4\\text{ m/s}$, $a = ${2 + variantOffset}\\text{ m/s}^2$, and $t = 3\\text{ s}$, find $v = u + at$.`;
  const expectedTarget = variantOffset === 0 ? data.correctAnswer : String(4 + (2 + variantOffset) * 3);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const cleanedInput = inputValue.trim().toLowerCase();
    const cleanedTarget = expectedTarget.trim().toLowerCase();
    const deterministic = verifyDeterministicMathAnswer(inputValue, expectedTarget);

    if (cleanedInput === cleanedTarget || deterministic.matched) {
      setIsSuccess(true);
      setErrorStatus(null);
      setTimeout(() => {
        onComplete();
      }, 1100);
    } else {
      setErrorStatus(
        language === "bn"
          ? "ভুল উত্তর! ক্লু দেখো অথবা নতুন প্রশ্ন নিয়ে চেষ্টা করো (-৩০ সেকেন্ড)।"
          : "Incorrect answer. Check the hint or try a fresh variant (-30s)."
      );
      onPenalty(30);
    }
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-border/60 pb-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider mb-1">
          <KeyRound className="w-4 h-4" />
          <span>{language === "bn" ? "চেম্বার ২: বিশ্লেষণী সমীকরণ ধাঁধা" : "Chamber 2: Analytical Formula Lock"}</span>
        </div>
        <h3 className="text-lg font-bold text-foreground">
          {language === "bn" ? data.titleBn : data.titleEn}
        </h3>
      </div>

      <div className="p-4 rounded-xl bg-muted/40 border border-border">
        <div className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
          <MathText text={language === "bn" ? activePromptBn : activePromptEn} />
        </div>
      </div>

      <form onSubmit={handleVerify} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
            {language === "bn" ? "উত্তর বা সমীকরণ লিখুন" : "Enter Answer or Formula"}
          </label>
          <MathKeyboardInput
            value={inputValue}
            onChange={setInputValue}
            placeholder={language === "bn" ? "সংখ্যা বা সূত্র লিখুন..." : "Enter numeric value or LaTeX..."}
            ariaLabel="Chamber equation input"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setVariantOffset((v) => v + 1);
                setInputValue("");
                setErrorStatus(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-card text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{language === "bn" ? "নতুন প্রশ্ন চেষ্টা করো" : "New Question Variant"}</span>
            </button>
            <button
              type="submit"
              disabled={isSuccess || !inputValue.trim()}
              className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md shrink-0"
            >
              <span>{language === "bn" ? "উত্তর যাচাই করুন" : "Verify Answer"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      <div className="pt-1">
        {!showHint ? (
          <button
            type="button"
            onClick={() => setShowHint(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:opacity-80"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{language === "bn" ? "গাইডের সংকেত দেখুন" : "Show Guide Hint"}</span>
          </button>
        ) : (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
            <div className="font-bold mb-1 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === "bn" ? "সংকেত:" : "Hint:"}</span>
            </div>
            <MathText text={language === "bn" ? data.hintBn : data.hintEn} />
          </div>
        )}
      </div>

      {errorStatus && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorStatus}</span>
        </div>
      )}

      {isSuccess && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            {language === "bn"
              ? "সঠিক উত্তর! পরবর্তী চেম্বার খুলে যাচ্ছে..."
              : "Correct! Advancing to Station 3..."}
          </span>
        </div>
      )}
    </div>
  );
};
