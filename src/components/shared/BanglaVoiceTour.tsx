"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useLanguage } from "@/lib/language-context";
import {
  loadVoiceSettings,
  saveVoiceSettings,
  speakGuideLine,
  stopVoiceSpeech,
  VoiceSettings,
} from "@/lib/voice-guide";
import { Button } from "@/components/ui/button";
import {
  Volume2,
  VolumeX,
  ArrowRight,
  ArrowLeft,
  X,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export interface TourStep {
  targetId: string;
  titleBn: string;
  titleEn: string;
  captionBn: string;
  captionEn: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    targetId: "tour-hero-continue",
    titleBn: "অধ্যায় ও দ্রুত খেলা শুরু",
    titleEn: "Continue Playing & Quick Switch",
    captionBn:
      "হ্যালো! আমি সাথী, তোমার বাংলা গাইড। এই বাটনে ক্লিক করলেই সরাসরি তোমার শ্রেণির ৩ডি এস্কেপ গেম শুরু হয়ে যাবে। চাইলে উপরে থেকে শ্রেণিও বদলাতে পারবে।",
    captionEn:
      "Hi! I am Sathi, your friendly guide. Click Play here anytime to jump right into your chapter 3D escape game, or switch your class above.",
  },
  {
    targetId: "tour-missions",
    titleBn: "আজকের সহজ মিশন ও উন্নতি",
    titleEn: "Today's Tasks & Real Progress",
    captionBn:
      "প্রতিদিন এখানে ৩টি ছোট কাজ পাবে। এগুলো শেষ করলে অতিরিক্ত কয়েন মিলবে, আর ডানপাশের কার্ডে তোমার আসল স্কোর কতটুকু বাড়ল তা দেখতে পাবে।",
    captionEn:
      "Complete these 3 quick daily tasks to earn bonus coins and watch your real score gain update automatically beside it.",
  },
  {
    targetId: "tour-chatbot",
    titleBn: "নিজের বই বা পিডিএফ থেকে গেম বানাও",
    titleEn: "Create a Game from Uploads",
    captionBn:
      "তোমার বইয়ের কোনো পৃষ্ঠার ছবি তুলে বা পিডিএফ আপলোড করে এখান থেকে নিজেই নতুন ৩ডি গেম তৈরি করতে পারবে।",
    captionEn:
      "Upload photos of any book page or PDF notes here to turn your own material into a playable 3D escape room.",
  },
  {
    targetId: "tour-syllabus",
    titleBn: "তোমার শ্রেণির সব অধ্যায়",
    titleEn: "Your Class Subjects & Chapters",
    captionBn:
      "এখানে শুধু তোমার নির্বাচিত শ্রেণির বিষয় ও অধ্যায়গুলো সাজানো আছে। যেকোনো অধ্যায়ের 'খেলো' বাটনে চাপলেই ৩ডি ল্যাব ও সৃজনশীল চ্যালেঞ্জ খুলে যাবে!",
    captionEn:
      "Only subjects and chapters for your chosen class appear here. Click Play on any chapter to launch the 3D escape room.",
  },
  {
    targetId: "tour-help-btn",
    titleBn: "যেকোনো সময় সাহায্য নাও",
    titleEn: "Replay Guide Anytime",
    captionBn:
      "সব দারুণভাবে সাজানো হয়েছে! ভবিষ্যতে কখনো গাইড আবার শুনতে চাইলে উপরের এই 'গাইড' বাটনে ক্লিক করলেই আমাকে পেয়ে যাবে। শুভকামনা!",
    captionEn:
      "You are all set! Whenever you want to replay this guided walkthrough, click the Guide button in the top bar anytime.",
  },
];

export const REPLAY_TOUR_EVENT = "learnescape:replay-tour";

export function BanglaVoiceTour({ username }: { username?: string }) {
  const { language } = useLanguage();
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() => loadVoiceSettings());

  const storageKey = `learnescape_tour_done_v1_${username || "learner"}`;

  // Auto-start once on first dashboard visit
  useEffect(() => {
    try {
      const seen = localStorage.getItem(storageKey);
      if (!seen) {
        const timer = setTimeout(() => {
          setStepIndex(0);
          setActive(true);
        }, 500);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  // Replay listener from top Help/Guide button
  useEffect(() => {
    const onReplay = () => {
      setStepIndex(0);
      setActive(true);
    };
    window.addEventListener(REPLAY_TOUR_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_TOUR_EVENT, onReplay);
  }, []);

  const currentStep = TOUR_STEPS[stepIndex] || TOUR_STEPS[0];

  const updateHighlightRect = useCallback(() => {
    if (!active || !currentStep) return;
    const el = document.querySelector(`[data-tour-id="${currentStep.targetId}"]`) as HTMLElement | null;
    if (!el) {
      setRect(null);
      return;
    }
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const box = el.getBoundingClientRect();
    setRect({
      top: Math.max(8, box.top - 6),
      left: Math.max(8, box.left - 6),
      width: box.width + 12,
      height: box.height + 12,
    });
  }, [active, currentStep]);

  useEffect(() => {
    if (!active) return;
    updateHighlightRect();
    const timer = setTimeout(updateHighlightRect, 220);
    window.addEventListener("resize", updateHighlightRect);
    window.addEventListener("scroll", updateHighlightRect, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateHighlightRect);
      window.removeEventListener("scroll", updateHighlightRect, true);
    };
  }, [active, stepIndex, updateHighlightRect]);

  useEffect(() => {
    if (!active || !currentStep) {
      stopVoiceSpeech();
      return;
    }
    const line = language === "bn" ? currentStep.captionBn : currentStep.captionEn;
    const cancelSpeech = speakGuideLine(line, language, voiceSettings);
    return () => {
      cancelSpeech();
    };
  }, [active, stepIndex, language, currentStep, voiceSettings]);

  const finishTour = () => {
    stopVoiceSpeech();
    setActive(false);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // ignore
    }
  };

  const updateSettings = (patch: Partial<VoiceSettings>) => {
    const next = { ...voiceSettings, ...patch };
    setVoiceSettings(next);
    saveVoiceSettings(next);
  };

  if (!active || !currentStep) return null;

  const caption = language === "bn" ? currentStep.captionBn : currentStep.captionEn;
  const title = language === "bn" ? currentStep.titleBn : currentStep.titleEn;

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label={language === "bn" ? "বাংলা ভয়েস গাইড ট্যুর" : "Voice Guide Tour"}
    >
      {/* Dimmed Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px]" onClick={finishTour} />

      {/* Spotlight Box around current element */}
      {rect && (
        <div
          className="fixed rounded-2xl border-2 border-primary shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] pointer-events-none transition-all duration-300"
          style={{
            top: `${rect.top}px`,
            left: `${rect.left}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
          }}
        />
      )}

      {/* Floating Sathi Guide Card (Always visible cleanly on desktop & 390px phone) */}
      <div className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[410px] rounded-2xl border border-primary/40 bg-card text-foreground p-4 sm:p-5 shadow-2xl space-y-3.5 z-[75]">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-primary/15 border border-primary/30 text-primary flex items-center justify-center shrink-0">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-primary">
                {language === "bn" ? "সাথী (বাংলা ভয়েস গাইড)" : "Sathi (Voice Guide)"} · {stepIndex + 1}/{TOUR_STEPS.length}
              </div>
              <h3 className="text-sm font-bold">{title}</h3>
            </div>
          </div>

          <button
            type="button"
            onClick={finishTour}
            aria-label={language === "bn" ? "গাইড বন্ধ করুন" : "Close guide"}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Synchronized Readable Captions */}
        <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground bg-muted/40 rounded-xl p-3 border border-border/60">
          {caption}
        </p>

        {/* Audio & Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2 gap-1 text-[11px]"
              onClick={() => speakGuideLine(caption, language, voiceSettings)}
            >
              <RotateCcw className="h-3 w-3" />
              <span>{language === "bn" ? "আবার বলো" : "Replay"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2 gap-1 text-[11px]"
              onClick={() => updateSettings({ muted: !voiceSettings.muted })}
            >
              {voiceSettings.muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
              <span>{voiceSettings.muted ? (language === "bn" ? "মিউট" : "Muted") : (language === "bn" ? "শব্দ চালু" : "Sound")}</span>
            </Button>

            <button
              type="button"
              onClick={() => {
                const speeds = [0.85, 1.0, 1.15];
                const idx = speeds.indexOf(voiceSettings.rate);
                updateSettings({ rate: speeds[(idx + 1) % speeds.length] });
              }}
              className="h-7 px-2 rounded-md border border-border bg-background hover:bg-muted font-mono text-[11px]"
            >
              {voiceSettings.rate}x
            </button>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-muted-foreground">{language === "bn" ? "ভলিউম" : "Vol"}</span>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.1}
              value={voiceSettings.volume}
              onChange={(e) => updateSettings({ volume: Number(e.target.value), muted: false })}
              aria-label={language === "bn" ? "ভলিউম" : "Volume"}
              className="w-14 accent-primary"
            />
          </div>
        </div>

        {/* Navigation Footer */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/60">
          <button
            type="button"
            onClick={finishTour}
            className="text-xs text-muted-foreground hover:text-foreground underline"
          >
            {language === "bn" ? "গাইড স্কিপ করুন" : "Skip guide"}
          </button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{language === "bn" ? "আগে" : "Back"}</span>
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (stepIndex + 1 >= TOUR_STEPS.length) finishTour();
                else setStepIndex((i) => i + 1);
              }}
              className="gap-1"
            >
              <span>
                {stepIndex + 1 >= TOUR_STEPS.length
                  ? language === "bn"
                    ? "শুরু করি"
                    : "Done"
                  : language === "bn"
                  ? "পরবর্তী"
                  : "Next"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
