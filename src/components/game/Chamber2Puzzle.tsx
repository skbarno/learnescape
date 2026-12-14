"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { Lock, Unlock, KeyRound, HelpCircle, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";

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

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const cleanedInput = inputValue.trim().toLowerCase();
    const cleanedTarget = data.correctAnswer.trim().toLowerCase();

    if (cleanedInput === cleanedTarget) {
      setIsSuccess(true);
      setErrorStatus(null);
      setTimeout(() => {
        onComplete();
      }, 1200);
    } else {
      setErrorStatus(
        language === "bn"
          ? "ভুল কোড! চেম্বার সিকিউরিটি অ্যালার্ম ট্রিগার হয়েছে (-৩০ সেকেন্ড জরিমানা)।"
          : "Incorrect decryption code. Chamber security alarm triggered (-30s penalty)."
      );
      onPenalty(30);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-sage-tint/40 dark:border-forest-pine/30 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-sage-primary uppercase tracking-wider mb-1">
          <KeyRound className="w-4 h-4" />
          <span>{language === "bn" ? "চেম্বার ২: বিশ্লেষণী সমীকরণ ধাঁধা" : "Chamber 2: Analytical Conundrum"}</span>
        </div>
        <h3 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
          {language === "bn" ? data.titleBn : data.titleEn}
        </h3>
      </div>

      <div className="p-4 rounded-xl bg-sage-mist/50 dark:bg-forest-obsidian/60 border border-sage-tint/60 dark:border-forest-pine/40">
        <p className="text-base font-medium text-forest-slate dark:text-sage-mist leading-relaxed">
          {language === "bn" ? data.promptBn : data.promptEn}
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleVerify} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint mb-2">
            {language === "bn" ? "ডিক্রিপশন কোড ইনপুট" : "Chamber Decryption Code"}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={language === "bn" ? "সংখ্যা বা কোড লিখুন..." : "Enter numeric code or value..."}
              disabled={isSuccess}
              className="flex-1 px-4 py-3 rounded-xl border border-sage-tint dark:border-forest-pine bg-white dark:bg-forest-slate text-forest-slate dark:text-sage-mist font-mono text-lg font-bold focus:outline-none focus:ring-2 focus:ring-sage-primary"
            />
            <button
              type="submit"
              disabled={isSuccess || !inputValue.trim()}
              className="px-6 py-3 rounded-xl bg-sage-primary text-forest-offwhite font-semibold text-sm hover:bg-sage-primary/90 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md shrink-0"
            >
              <span>{language === "bn" ? "কোড যাচাই" : "Verify Code"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Hint Accordion */}
      <div className="pt-2">
        {!showHint ? (
          <button
            onClick={() => setShowHint(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage-primary hover:text-sage-primary/80 transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{language === "bn" ? "এআই শিক্ষক ক্লু দেখুন" : "Request AI Teacher Formula Clue"}</span>
          </button>
        ) : (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-700/40 text-xs text-amber-900 dark:text-amber-200">
            <div className="font-bold mb-1 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
              <span>{language === "bn" ? "এআই শিক্ষক নোট:" : "AI Teacher Note:"}</span>
            </div>
            <p>{language === "bn" ? data.hintBn : data.hintEn}</p>
          </div>
        )}
      </div>

      {/* Feedback Messages */}
      {errorStatus && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-300 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
          <span>{errorStatus}</span>
        </div>
      )}

      {isSuccess && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>
            {language === "bn"
              ? "কোড সঠিক! চেম্বার ২ ডিঅ্যাক্টিভেটেড। চেম্বার ৩-এ যাচ্ছি..."
              : "Code Decrypted! Chamber 2 Disengaged. Advancing to Chamber 3 Crisis Simulation..."}
          </span>
        </div>
      )}
    </div>
  );
};
