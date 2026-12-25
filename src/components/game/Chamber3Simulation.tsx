"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { MathText } from "@/components/shared/MathText";
import { AlertTriangle, ShieldCheck, ArrowRight, CheckCircle2, XCircle } from "lucide-react";

interface Chamber3Props {
  data: {
    titleEn: string;
    titleBn: string;
    scenarioEn: string;
    scenarioBn: string;
    choices: {
      id: string;
      textEn: string;
      textBn: string;
      isCorrect: boolean;
      feedbackEn: string;
      feedbackBn: string;
    }[];
  };
  onComplete: () => void;
}

export const Chamber3Simulation: React.FC<Chamber3Props> = ({ data, onComplete }) => {
  const { language } = useLanguage();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const activeChoice = data.choices.find((c) => c.id === selectedId);

  const handleAction = () => {
    if (!activeChoice) return;
    setSubmitted(true);
    if (activeChoice.isCorrect) {
      setTimeout(() => {
        onComplete();
      }, 1500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tactical Crisis Banner */}
      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            {language === "bn" ? "জরুরি সংকট সিমুলেশন সক্রিয়" : "Active Crisis Simulation"}
          </span>
        </div>
        <span className="text-[11px] font-mono font-semibold text-amber-700 dark:text-amber-300">
          STATUS: CRITICAL
        </span>
      </div>

      <div>
        <div className="text-xs font-semibold text-sage-primary uppercase tracking-wider mb-1">
          {language === "bn" ? "চেম্বার ৩: ফলিত সংকট মোকাবিলা" : "Chamber 3: Applied Crisis Simulation"}
        </div>
        <h3 className="text-xl font-bold text-forest-slate dark:text-sage-mist">
          {language === "bn" ? data.titleBn : data.titleEn}
        </h3>
      </div>

      <div className="p-4 rounded-xl bg-sage-mist/50 dark:bg-forest-obsidian/60 border border-sage-tint/60 dark:border-forest-pine/40">
        <p className="text-sm md:text-base font-medium text-forest-slate dark:text-sage-mist leading-relaxed">
          <MathText text={language === "bn" ? data.scenarioBn : data.scenarioEn} />
        </p>
      </div>

      {/* Decision Options */}
      <div className="space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-forest-pine dark:text-sage-tint">
          {language === "bn" ? "সিস্টেম স্থিতিশীলকরণ ব্যবস্থা নির্বাচন করুন" : "Select System Stabilization Intervention"}
        </div>

        {data.choices.map((choice) => {
          const isSelected = selectedId === choice.id;
          let borderClasses = "border-sage-tint/60 dark:border-forest-pine/40 hover:border-sage-primary";
          let bgClasses = "bg-white dark:bg-forest-slate";

          if (submitted) {
            if (choice.isCorrect) {
              borderClasses = "border-emerald-500 ring-2 ring-emerald-500/30";
              bgClasses = "bg-emerald-50 dark:bg-emerald-950/20";
            } else if (isSelected && !choice.isCorrect) {
              borderClasses = "border-red-500 ring-2 ring-red-500/30";
              bgClasses = "bg-red-50 dark:bg-red-950/20";
            }
          } else if (isSelected) {
            borderClasses = "border-sage-primary ring-2 ring-sage-primary/30";
            bgClasses = "bg-sage-mist/40 dark:bg-forest-obsidian/80";
          }

          return (
            <button
              key={choice.id}
              onClick={() => {
                if (!submitted || !choice.isCorrect) {
                  setSelectedId(choice.id);
                  setSubmitted(false);
                }
              }}
              className={`w-full p-4 rounded-xl border text-left transition-all ${borderClasses} ${bgClasses} flex items-start justify-between gap-3`}
            >
              <span className="text-sm font-medium text-forest-slate dark:text-sage-mist">
                <MathText text={language === "bn" ? choice.textBn : choice.textEn} />
              </span>
              {submitted && choice.isCorrect && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              )}
              {submitted && isSelected && !choice.isCorrect && (
                <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Choice Feedback */}
      {submitted && activeChoice && (
        <div
          className={`p-3.5 rounded-xl border text-xs ${
            activeChoice.isCorrect
              ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 text-emerald-800 dark:text-emerald-300"
              : "bg-red-50 dark:bg-red-950/20 border-red-300 text-red-800 dark:text-red-300"
          }`}
        >
          <div className="font-bold mb-1">
            {activeChoice.isCorrect
              ? language === "bn"
                ? "সিস্টেম স্থিতিশীল হয়েছে!"
                : "System Stabilization Achieved!"
              : language === "bn"
              ? "ত্রুটিপূর্ণ হস্তক্ষেপ!"
              : "Failed Intervention!"}
          </div>
          <p>{language === "bn" ? activeChoice.feedbackBn : activeChoice.feedbackEn}</p>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-sage-tint/40 dark:border-forest-pine/30">
        <div className="text-xs text-forest-pine dark:text-sage-tint">
          {submitted && activeChoice?.isCorrect && (
            <span className="text-emerald-600 font-bold">
              {language === "bn"
                ? "ভল্ট চেম্বার উন্মুক্ত হচ্ছে..."
                : "Chamber 3 Stabilized. Vault Door Exposed..."}
            </span>
          )}
        </div>

        <button
          onClick={handleAction}
          disabled={!selectedId || (submitted && activeChoice?.isCorrect === true)}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sage-primary text-forest-offwhite font-semibold text-sm hover:bg-sage-primary/90 disabled:opacity-50 transition-all shadow-md"
        >
          <span>{language === "bn" ? "প্রোটোকল কার্যকর করুন" : "Execute Protocol"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
