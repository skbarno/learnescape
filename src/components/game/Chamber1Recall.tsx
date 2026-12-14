"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { CheckCircle2, AlertCircle, ArrowRight, Lock, Unlock } from "lucide-react";

interface Chamber1Props {
  data: {
    titleEn: string;
    titleBn: string;
    questionEn: string;
    questionBn: string;
    options: { id: string; textEn: string; textBn: string; isCorrect: boolean }[];
  };
  onComplete: () => void;
}

export const Chamber1Recall: React.FC<Chamber1Props> = ({ data, onComplete }) => {
  const { language } = useLanguage();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const handleSubmit = () => {
    if (!selectedId) return;
    const option = data.options.find((o) => o.id === selectedId);
    if (option) {
      setIsSubmitted(true);
      setIsCorrect(option.isCorrect);
      if (option.isCorrect) {
        setTimeout(() => {
          onComplete();
        }, 1200);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-sage-tint/40 dark:border-forest-pine/30 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-sage-primary uppercase tracking-wider mb-1">
          <Lock className="w-4 h-4" />
          <span>{language === "bn" ? "চেম্বার ১: মৌলিক ধারণা যাচাই" : "Chamber 1: Conceptual Reconnaissance"}</span>
        </div>
        <h3 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
          {language === "bn" ? data.titleBn : data.titleEn}
        </h3>
      </div>

      <div className="p-4 rounded-xl bg-sage-mist/50 dark:bg-forest-obsidian/60 border border-sage-tint/60 dark:border-forest-pine/40">
        <p className="text-base font-medium text-forest-slate dark:text-sage-mist leading-relaxed">
          {language === "bn" ? data.questionBn : data.questionEn}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {data.options.map((opt) => {
          const isSelected = selectedId === opt.id;
          let borderClasses = "border-sage-tint/60 dark:border-forest-pine/40 hover:border-sage-primary";
          let bgClasses = "bg-white dark:bg-forest-slate";

          if (isSubmitted) {
            if (opt.isCorrect) {
              borderClasses = "border-emerald-500 ring-2 ring-emerald-500/30";
              bgClasses = "bg-emerald-50 dark:bg-emerald-950/20";
            } else if (isSelected && !opt.isCorrect) {
              borderClasses = "border-red-500 ring-2 ring-red-500/30";
              bgClasses = "bg-red-50 dark:bg-red-950/20";
            }
          } else if (isSelected) {
            borderClasses = "border-sage-primary ring-2 ring-sage-primary/30";
            bgClasses = "bg-sage-mist/40 dark:bg-forest-obsidian/80";
          }

          return (
            <button
              key={opt.id}
              onClick={() => {
                if (!isSubmitted || !isCorrect) {
                  setSelectedId(opt.id);
                  setIsSubmitted(false);
                }
              }}
              className={`p-4 rounded-xl border text-left transition-all ${borderClasses} ${bgClasses} flex items-start justify-between gap-3`}
            >
              <span className="text-sm font-medium text-forest-slate dark:text-sage-mist">
                {language === "bn" ? opt.textBn : opt.textEn}
              </span>
              {isSubmitted && opt.isCorrect && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              )}
              {isSubmitted && isSelected && !opt.isCorrect && (
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-sage-tint/40 dark:border-forest-pine/30">
        <div>
          {isSubmitted && !isCorrect && (
            <p className="text-xs font-semibold text-red-600 dark:text-red-400">
              {language === "bn" ? "ভুল উত্তর! আবার চেষ্টা করুন।" : "Incorrect lock combination. Analyze the laws and retry."}
            </p>
          )}
          {isSubmitted && isCorrect && (
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Unlock className="w-4 h-4" />
              <span>{language === "bn" ? "চেম্বার ১ আনলক হয়েছে! পরবর্তী স্তরে যাচ্ছি..." : "Chamber 1 Seal Disengaged! Advancing to Chamber 2..."}</span>
            </p>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!selectedId || (isSubmitted && isCorrect === true)}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sage-primary text-forest-offwhite font-semibold text-sm hover:bg-sage-primary/90 disabled:opacity-50 transition-all shadow-md"
        >
          <span>{language === "bn" ? "লক মেলান" : "Disengage Seal"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
